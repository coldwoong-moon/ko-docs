<!-- 원문: https://docs.langchain.com/langsmith/custom-middleware | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 서버 미들웨어를 추가하는 방법

Starlette나 FastAPI를 사용해 LangSmith Agent Server 배포에 사용자 지정 HTTP 서버 미들웨어를 추가합니다.

!!! info

    이 페이지는 LangSmith 배포 전체에서 HTTP 요청과 응답을 가로채는 **HTTP 서버 미들웨어**(Starlette/FastAPI ASGI 미들웨어)를 다룹니다. 에이전트 루프 안의 모델 호출, 도구 실행, 그 밖의 동작을 사용자 지정하려면 [LangChain 에이전트 미들웨어](https://docs.langchain.com/oss/python/langchain/middleware/overview)를 참고하세요.

LangSmith에 에이전트를 배포할 때 서버에 사용자 지정 HTTP 미들웨어를 추가하면 핵심 서버 로직을 수정하지 않고도 요청 지표 로깅, 헤더 주입이나 확인, 보안 정책 적용 같은 일을 처리할 수 있습니다. 방식은 [사용자 지정 라우트 추가하기](custom-routes.md)와 같습니다. 직접 만든 [`Starlette`](https://starlette.dev/applications/) 앱을 제공하세요([`FastAPI`](https://fastapi.tiangolo.com/), [`FastHTML`](https://fastht.ml/) 및 그 밖의 호환 앱 포함).

서버 미들웨어를 추가하면 사용자 지정 엔드포인트로 가는 것이든 내장 LangSmith API로 가는 것이든, 배포 전체에서 요청과 응답을 가로채고 수정할 수 있습니다.

아래는 FastAPI를 사용하는 예제입니다.

!!! note

    사용자 지정 서버 미들웨어는 Python 배포에서만 사용할 수 있으며 `langgraph-api>=0.0.26`이 필요합니다.

## 앱 만들기

**기존** LangSmith 애플리케이션에서 시작해 다음 미들웨어 코드를 `webapp.py` 파일에 추가합니다. 처음부터 시작한다면 CLI를 사용해 템플릿으로 새 앱을 만들 수 있습니다.

```bash
langgraph new --template=new-langgraph-project-python my_new_project
```

LangGraph 프로젝트가 준비되면 다음 앱 코드를 추가합니다.

```python title="{}" hl_lines="5"
# ./src/agent/webapp.py
from fastapi import FastAPI, Request
from starlette.middleware.base import BaseHTTPMiddleware

app = FastAPI()

class CustomHeaderMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers['X-Custom-Header'] = 'Hello from middleware!'
        return response

# Add the middleware to the app
app.add_middleware(CustomHeaderMiddleware)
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

### 미들웨어 순서 사용자 지정하기

기본적으로 사용자 지정 미들웨어는 인증 로직보다 먼저 실행됩니다. 사용자 지정 미들웨어를 인증 *후에* 실행하려면 `http` 구성에서 `middleware_order`를 `auth_first`로 설정합니다. 이 설정에는 Agent Server v0.4.35 이상이 필요합니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent/graph.py:graph"
  },
  "env": ".env",
  "http": {
    "app": "./src/agent/webapp.py:app",
    "middleware_order": "auth_first"
  },
  "auth": {
    "path": "./auth.py:my_auth"
  }
}
```

## 서버 시작하기

로컬에서 서버를 테스트합니다.

```bash
langgraph dev --no-browser
```

이제 서버의 모든 응답에 사용자 지정 헤더 `X-Custom-Header`가 포함됩니다.

## 배포하기

이 앱은 그대로 클라우드나 셀프 호스팅 플랫폼에 배포할 수 있습니다.

## 다음 단계

이제 배포에 사용자 지정 서버 미들웨어를 추가했으니, 비슷한 기법으로 [사용자 지정 라우트](custom-routes.md)를 추가하거나 [사용자 지정 수명 주기 이벤트](custom-lifespan.md)를 정의해 서버의 동작을 더 사용자 지정할 수 있습니다.
