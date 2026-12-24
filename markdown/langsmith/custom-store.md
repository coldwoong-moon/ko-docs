<!-- 원문: https://docs.langchain.com/langsmith/custom-store | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 저장소를 사용하는 방법

에이전트 배포에서 내장 Postgres 저장소를 사용자 지정 BaseStore 구현으로 교체합니다.

LangSmith에 에이전트를 배포하면 서버가 Postgres 기반의 장기 메모리 저장소를 기본으로 제공하며, 선택적으로 pgvector를 통한 벡터 검색도 사용할 수 있습니다. 이를 직접 만든 [BaseStore](https://reference.langchain.com/python/langchain-core/stores/BaseStore) 구현으로 교체해 다른 스토리지 백엔드, 사용자 지정 인덱싱, 특화된 검색 기능을 사용할 수 있습니다.

`BaseStore` 인스턴스를 yield하는 비동기 컨텍스트 관리자의 경로를 제공하면 서버가 저장소의 수명 주기를 자동으로 관리합니다.

!!! warning

    사용자 지정 저장소는 **알파** 단계입니다. 마이너 버전 업데이트에서 이 기능에 호환성이 깨지는 변경이 생길 수 있습니다.

## 저장소 정의하기

**기존** LangSmith 애플리케이션에서 시작해, 사용자 지정 저장소를 yield하는 비동기 컨텍스트 관리자를 정의하는 파일을 만듭니다. 새 프로젝트를 시작한다면 CLI를 사용해 템플릿으로 앱을 만들 수 있습니다.

```bash
langgraph new --template=new-langgraph-project-python my_new_project
```

비동기 컨텍스트 관리자 패턴을 사용하면 서버가 애플리케이션 수명 주기의 적절한 시점에 저장소 연결을 열고 닫을 수 있습니다. 다음 예제는 시맨틱 검색과 함께 `AsyncSqliteStore`를 사용합니다.

!!! note

    SQLite는 프로덕션 배포에 권장하지 않습니다.

```python
# ./src/agent/store.py
import contextlib

from langchain.embeddings import init_embeddings
from langgraph.store.base import IndexConfig
from langgraph.store.sqlite import AsyncSqliteStore

embeddings = init_embeddings("openai:text-embedding-3-small")

@contextlib.asynccontextmanager
async def generate_store():
    """Yield a BaseStore, open for the duration of the server."""
    async with AsyncSqliteStore.from_conn_string(
        "./custom_store.sql",
        index=IndexConfig(
            dims=1536,
            embed=embeddings,
            fields=["$"],
        ),
    ) as store:
        await store.setup()
        yield store
```

!!! note

    사용자 지정 저장소를 구성하면 내장 Postgres 저장소를 완전히 **대체합니다**. 시맨틱 검색이나 TTL 정리 같은 기능은 구현에 따라 달라집니다.

## `langgraph.json` 구성하기

[`langgraph.json` 구성 파일](application-structure.md#configuration-file-concepts)에 `store` 키를 추가합니다. `path`는 [앞에서 정의한](#define-the-store) 비동기 컨텍스트 관리자를 가리킵니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent/graph.py:graph"
  },
  "env": ".env",
  "store": {
    "path": "./src/agent/store.py:generate_store"
  }
}
```

## 서버 시작하기

로컬에서 서버를 테스트합니다.

```bash
langgraph dev --no-browser
```

서버 로그에서 사용자 지정 저장소가 활성화되었음을 확인할 수 있습니다.

```
Using custom store. Skipping store TTL sweeper.
```

## 배포하기

이 앱은 그대로 LangSmith나 셀프 호스팅 플랫폼에 배포할 수 있습니다.

## 다음 단계

- [사용자 지정 체크포인터를 사용](custom-checkpointer.md)해 내장 체크포인트 스토리지를 교체합니다.
- LangGraph의 [지속성과 메모리](https://docs.langchain.com/oss/python/langgraph/persistence)를 알아봅니다.
