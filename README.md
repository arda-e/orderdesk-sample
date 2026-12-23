# graph-lab

A local playground for feeding `sample-repo/` (code, requirements, bug report) into two graph tools.

## Installed

| Part | Version | Where |
|---|---|---|
| FalkorDB (Docker) | 4.20.1 on Redis 8.6.3, image pinned by digest | `docker-compose.yml` |
| GraphRAG-SDK (`graphrag-sdk[litellm]`) | 1.9.0, LiteLLM 1.115.0, `falkordb` client 1.8.2 | `.venv` (Python 3.13) |
| Auryn (`auryn-core[typescript,http]`) | 1.9.1 | `.venv` |
| scip-typescript (Auryn deep pass) | 0.6.2 | `node_modules` |

Only Auryn's TypeScript and HTTP plugins are installed, not the whole `falkordb-auryn` bundle.

Reinstall (`hnswlib` compiles from source and needs the Xcode command line tools):

    uv venv --python /opt/homebrew/bin/python3.13 .venv
    VIRTUAL_ENV=$PWD/.venv uv pip install -r requirements.txt
    npm ci --ignore-scripts

## Database

    docker compose up -d      # start
    docker compose stop       # stop, data stays in the volume graph-lab_data

Database `127.0.0.1:16390`, browser UI <http://localhost:13390>. No password; bound to localhost only.
To change ports, edit `.env`.

## API key

Type it after `ANTHROPIC_API_KEY=` in `.env` (git-ignored). Model: `GRAPHRAG_LLM_MODEL`, default `claude-opus-5-6`.

Embeddings are local: Ollama must be running with `qwen3-embedding:0.6b` (1024 dimensions).
If you change the embedding model, delete the `sample_docs` graph first.

## Scripts

    scripts/smoke.sh                                   # no LLM, no key
    scripts/auryn_index.sh                             # sample-repo -> graph sample_code (fast pass)
    scripts/auryn_index.sh --deep                      # adds compiler-resolved calls
    .venv/bin/python scripts/graphrag_ingest.py "Which requirement does the bug report break?"
    .venv/bin/python scripts/graphrag_ingest.py --source "..."    # also ingest .ts/.tsx

- `graphrag_ingest.py` costs API money. Unchanged files are skipped on re-runs; a file you delete stays
  in the graph until you delete the graph.
- It extracts entities with the LLM, not the SDK's default GLiNER (which downloads a model from HuggingFace).
- `temperature`, `top_p` and `top_k` are dropped from every request (LiteLLM `additional_drop_params`).
- The deep pass writes a temporary `tsconfig.json` / `index.scip` into the indexed folder if it has none,
  then removes it. Run `npm install` in `sample-repo` yourself first if you want its types resolved.
- Auryn keeps its state in `.auryn-home/`; `auryn install` / MCP registration was not run.

Look at a graph in the browser UI, or:

    docker exec graph-lab-falkordb redis-cli GRAPH.RO_QUERY sample_code "MATCH (a)-[r:CALLS]->(b) RETURN a.name, b.name"

## Not verified

- No request has reached Anthropic. The GraphRAG path was run only against a local stub that returns canned
  text, so extraction quality, answer quality, cost and model-specific errors are unknown.
- Auryn has indexed `sample-repo` (fast and deep pass). GraphRAG has not been run on it.
