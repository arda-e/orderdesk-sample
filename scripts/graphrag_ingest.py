#!/usr/bin/env python
"""Build the `sample_docs` knowledge graph from sample-repo/docs and answer one question.

    .venv/bin/python scripts/graphrag_ingest.py [--source] "question"
"""
import argparse
import asyncio
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = ROOT / "sample-repo"
GRAPH_NAME = "sample_docs"
SOURCE_SUFFIXES = {".ts", ".tsx"}
SKIP_DIRS = {"node_modules", "dist", "build", "coverage", ".git", ".auryn"}

# Set before litellm is imported: no model-price download, no HuggingFace access.
os.environ.setdefault("LITELLM_LOCAL_MODEL_COST_MAP", "True")
os.environ.setdefault("LITELLM_MODE", "PRODUCTION")
os.environ.setdefault("HF_HUB_OFFLINE", "1")

from dotenv import load_dotenv  # noqa: E402

load_dotenv(ROOT / ".env")

# Points TIKTOKEN_CACHE_DIR at the tokenizer files bundled with litellm.
import litellm.litellm_core_utils.default_encoding  # noqa: E402,F401
from graphrag_sdk import (  # noqa: E402
    ConnectionConfig,
    GraphExtraction,
    GraphRAG,
    LiteLLM,
    LiteLLMEmbedder,
    LLMExtractor,
)


def make_llm(**overrides) -> LiteLLM:
    """Claude rejects temperature/top_p/top_k with HTTP 400; the SDK sends temperature=0.0."""
    model = os.environ.get("GRAPHRAG_LLM_MODEL") or "claude-opus-5-6"
    if "/" not in model:
        model = f"anthropic/{model}"
    settings = {
        "model": model,
        "max_tokens": 16000,
        "drop_params": True,
        "additional_drop_params": ["temperature", "top_p", "top_k"],
        **overrides,
    }
    return LiteLLM(**settings)


def make_embedder() -> LiteLLMEmbedder:
    return LiteLLMEmbedder(
        model=os.environ.get("GRAPHRAG_EMBED_MODEL") or "ollama/qwen3-embedding:0.6b",
        api_base=os.environ.get("OLLAMA_API_BASE") or "http://127.0.0.1:11434",
    )


def collect_files(include_source: bool) -> list[Path]:
    files = sorted((SAMPLE / "docs").glob("*.md"))
    if include_source:
        files += sorted(
            path
            for path in SAMPLE.rglob("*")
            if path.suffix in SOURCE_SUFFIXES
            and path.is_file()
            and not SKIP_DIRS & set(path.relative_to(SAMPLE).parts)
        )
    return files


async def run(question: str, files: list[Path]) -> None:
    embedder = make_embedder()
    try:
        dimension = len(embedder.embed_query("dimension probe"))
    except Exception as exc:
        sys.exit(f"ERROR: embedding model '{embedder.model_name}' is not reachable (is Ollama running?): {exc}")

    llm = make_llm()
    async with GraphRAG(
        connection=ConnectionConfig(
            host=os.environ.get("FALKORDB_HOST") or "127.0.0.1",
            port=int(os.environ.get("FALKORDB_PORT") or 16390),
            graph_name=GRAPH_NAME,
        ),
        llm=llm,
        embedder=embedder,
        embedding_dimension=dimension,
    ) as rag:
        # LLMExtractor instead of the default GLiNER, which downloads a model from HuggingFace.
        extractor = GraphExtraction(llm, entity_extractor=LLMExtractor(llm))
        changed = 0
        for path in files:
            name = path.relative_to(SAMPLE).as_posix()
            # update() covers new, changed and unchanged (no-op) documents.
            result = await rag.update(
                str(path), document_id=name, extractor=extractor, if_missing="ingest"
            )
            changed += not result.no_op
            print(f"{'unchanged' if result.no_op else 'ingested '}  {name}")
        if changed:
            await rag.finalize()
        answer = await rag.completion(question)
        print(f"\n{answer.answer}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("question")
    parser.add_argument("--source", action="store_true", help="also ingest .ts/.tsx source files")
    args = parser.parse_args()

    if not os.environ.get("ANTHROPIC_API_KEY", "").strip():
        sys.exit(f"ERROR: ANTHROPIC_API_KEY is empty. Put your key in {ROOT / '.env'} and run again.")
    files = collect_files(args.source)
    if not files:
        sys.exit(f"ERROR: nothing to ingest under {SAMPLE / 'docs'}")
    asyncio.run(run(args.question, files))


if __name__ == "__main__":
    main()
