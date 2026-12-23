"""LLM-free checks, run by scripts/smoke.sh. Argument: db | sdk | payload | count GRAPH"""
import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import graphrag_ingest as app  # loads .env and sets the offline switches
from falkordb import FalkorDB


def db() -> FalkorDB:
    return FalkorDB(host="127.0.0.1", port=int(app.os.environ.get("FALKORDB_PORT") or 16390))


def check_db() -> None:
    client = db()
    assert client.connection.ping()
    graph = client.select_graph("smoke_roundtrip")
    graph.query("CREATE (:Smoke {value: 42})")
    value = graph.query("MATCH (n:Smoke) RETURN n.value").result_set[0][0]
    graph.delete()
    assert value == 42, value
    print(f"ping ok, wrote and read back value={value}")


def check_sdk() -> None:
    import graphrag_sdk

    print(f"graphrag_sdk {graphrag_sdk.__version__}")


def check_payload() -> None:
    """Send one request to a local stub (not Anthropic) and inspect the body."""
    seen = {}

    class Stub(BaseHTTPRequestHandler):
        def do_POST(self):
            seen.update(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
            body = json.dumps({
                "id": "msg_stub", "type": "message", "role": "assistant", "model": seen["model"],
                "content": [{"type": "text", "text": "stub"}], "stop_reason": "end_turn",
                "usage": {"input_tokens": 1, "output_tokens": 1},
            }).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):
            pass

    server = HTTPServer(("127.0.0.1", 0), Stub)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    llm = app.make_llm(api_key="stub-not-a-key", api_base=f"http://127.0.0.1:{server.server_port}")
    # top_p/top_k passed on purpose: they must be dropped too.
    llm.invoke("hello", top_p=0.9, top_k=5)
    server.shutdown()
    bad = {"temperature", "top_p", "top_k", "tool_choice"} & seen.keys()
    assert not bad, f"forbidden parameters sent: {bad}"
    assert seen["messages"][-1]["role"] == "user", "assistant prefill"
    print(f"model={seen['model']} max_tokens={seen['max_tokens']} keys={sorted(seen)}")


def check_count(name: str) -> None:
    graph = db().select_graph(name)
    nodes = graph.ro_query("MATCH (n) RETURN count(n)").result_set[0][0]
    edges = graph.ro_query("MATCH ()-[r]->() RETURN count(r)").result_set[0][0]
    calls = graph.ro_query(
        "MATCH (a)-[r:CALLS]->(b) RETURN a.name, b.name, r.resolution ORDER BY a.name, b.name"
    ).result_set
    assert nodes and edges and calls, f"nodes={nodes} edges={edges} calls={len(calls)}"
    print(f"nodes={nodes} edges={edges} CALLS={[f'{a}->{b}({r})' for a, b, r in calls]}")


if __name__ == "__main__":
    {"db": check_db, "sdk": check_sdk, "payload": check_payload, "count": check_count}[sys.argv[1]](*sys.argv[2:])
