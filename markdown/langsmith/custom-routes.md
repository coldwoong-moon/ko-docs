<!-- 원문: https://docs.langchain.com/langsmith/custom-routes | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 라우트를 추가하는 방법

LangSmith Agent Server에 에이전트를 배포하면 서버는 실행과 스레드 만들기, 장기 메모리 저장소와의 상호작용, 구성 가능한 어시스턴트 관리, 그 밖의 핵심 기능을 위한 라우트를 자동으로 노출합니다([모든 기본 API 엔드포인트 보기](https://docs.langchain.com/langsmith/server-api-ref)).

직접 만든 앱 객체를 제공하고 그 경로를 `langgraph.json`에 전달하면 사용자 지정 라우트를 추가할 수 있습니다(예: Python의 [`Starlette`](https://starlette.dev/applications/) 앱이나 TypeScript의 [`Hono`](https://hono.dev/) 앱).

사용자 지정 앱 객체를 정의하면 원하는 라우트를 무엇이든 추가할 수 있으므로, `/login` 엔드포인트를 추가하는 것부터 전체 풀스택 웹 앱을 작성하는 것까지 모두 하나의 Agent Server에 배포할 수 있습니다.

아래는 Python과 TypeScript 예제입니다.

## 앱 만들기

**기존** LangSmith 애플리케이션에서 시작해 다음 사용자 지정 라우트 코드를 앱 파일에 추가합니다. 처음부터 시작한다면 CLI를 사용해 템플릿으로 새 앱을 만들 수 있습니다.

=== "Python"

    ```bash
    langgraph new --template=new-langgraph-project-python my_new_project
    ```

    LangGraph 프로젝트가 준비되면 다음 앱 코드를 추가합니다.

    ```python title="{}" hl_lines="4"
    # ./src/agent/webapp.py
    from fastapi import FastAPI

    app = FastAPI()

    @app.get("/hello")
    def read_root():
        return {"Hello": "World"}
    ```

## `langgraph.json` 구성하기

`langgraph.json` 구성 파일에 다음을 추가합니다. 경로가 [앞 절](#create-app)에서 만든 앱 인스턴스를 가리키는지 확인하세요.

=== "Python"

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

=== "Python"

    ```bash
    langgraph dev --no-browser
    ```

브라우저에서 `localhost:2024/hello`로 이동하면(`2024`는 기본 개발 포트입니다) `/hello` 엔드포인트가 JSON 응답을 반환하는 것을 볼 수 있습니다. TypeScript 예제에서는 `localhost:2024/custom/hello`로 이동하세요.

TypeScript의 `http.app` 구성은 `langgraph dev`를 사용하는 로컬 개발과 `langgraph up`을 사용하는 Docker에서 모두 작동합니다.

!!! note

    **기본 엔드포인트 가리기**
    앱에서 만든 라우트는 시스템 기본값보다 우선합니다. 즉, 어떤 기본 엔드포인트든 가리고 동작을 다시 정의할 수 있습니다.

## 배포하기

이 앱은 그대로 LangSmith나 셀프 호스팅 플랫폼에 배포할 수 있습니다.

## 다음 단계

이제 배포에 사용자 지정 라우트를 추가했으니, 같은 기법으로 [사용자 지정 서버 미들웨어](custom-middleware.md)와 [사용자 지정 수명 주기 이벤트](custom-lifespan.md)를 정의하는 등 서버의 동작을 더 사용자 지정할 수 있습니다.
