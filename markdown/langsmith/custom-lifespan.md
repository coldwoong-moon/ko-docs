<!-- 원문: https://docs.langchain.com/langsmith/custom-lifespan | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 수명 주기 이벤트를 추가하는 방법

LangSmith에 에이전트를 배포할 때는 서버가 시작될 때 데이터베이스 연결 같은 리소스를 초기화하고, 종료될 때 이를 제대로 닫아야 하는 경우가 많습니다. 수명 주기(lifespan) 이벤트를 사용하면 서버의 시작 및 종료 과정에 연결해 이런 중요한 설정 및 정리 작업을 처리할 수 있습니다.

방식은 [사용자 지정 라우트 추가하기](custom-routes.md)와 같습니다. 직접 만든 [`Starlette`](https://starlette.dev/applications/) 앱을 제공하세요([`FastAPI`](https://fastapi.tiangolo.com/), [`FastHTML`](https://fastht.ml/) 및 그 밖의 호환 앱 포함).

아래는 FastAPI를 사용하는 예제입니다.

!!! note

    사용자 지정 수명 주기 이벤트는 Python 배포에서만 사용할 수 있으며 `langgraph-api>=0.0.26`이 필요합니다.

## 앱 만들기

**기존** LangSmith 애플리케이션에서 시작해 다음 수명 주기 코드를 `webapp.py` 파일에 추가합니다. 처음부터 시작한다면 CLI를 사용해 템플릿으로 새 앱을 만들 수 있습니다.

```bash
langgraph new --template=new-langgraph-project-python my_new_project
```

LangGraph 프로젝트가 준비되면 다음 앱 코드를 추가합니다.

```python title="{}" hl_lines="19"
# ./src/agent/webapp.py
from contextlib import asynccontextmanager
from fastapi import FastAPI
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

@asynccontextmanager
async def lifespan(app: FastAPI):
    # for example...
    engine = create_async_engine("postgresql+asyncpg://user:pass@localhost/db")
    # Create reusable session factory
    async_session = sessionmaker(engine, class_=AsyncSession)
    # Store in app state
    app.state.db_session = async_session
    yield
    # Clean up connections
    await engine.dispose()

app = FastAPI(lifespan=lifespan)

# ... can add custom routes if needed.
```

## `langgraph.json` 구성하기

`langgraph.json` 구성 파일에 다음을 추가합니다. 경로가 위에서 만든 `webapp.py` 파일을 가리키는지 확인하세요.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent/graph.py:graph"
  },
  "env": ".env",
  "http": {
    "app": "./src/agent/webapp.py:app"
  }
  // Other configuration options like auth, store, etc.
}
```

## 서버 시작하기

로컬에서 서버를 테스트합니다.

```bash
langgraph dev --no-browser
```

서버가 시작되면 시작 메시지가 출력되고, `Ctrl+C`로 중지하면 정리 메시지가 출력됩니다.

## 배포하기

앱은 그대로 클라우드나 셀프 호스팅 플랫폼에 배포할 수 있습니다.

## 다음 단계

이제 배포에 수명 주기 이벤트를 추가했으니, 비슷한 기법으로 [사용자 지정 라우트](custom-routes.md)나 [사용자 지정 서버 미들웨어](custom-middleware.md)를 추가해 서버의 동작을 더 사용자 지정할 수 있습니다.
