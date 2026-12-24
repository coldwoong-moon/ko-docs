<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/terminal | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 터미널

로컬 컴퓨터에서 CLI로 Phoenix 실행하기

터미널에서 Phoenix를 실행하는 것이 로컬에서 Phoenix를 시작하는 가장 빠른 방법입니다.

1. **<span className="step-title">Phoenix 라이브러리 설치하기</span>**

    터미널에서 다음 명령을 실행해 Phoenix를 설치하세요.

    ```bash
    pip install arize-phoenix
    ```

2. **<span className="step-title">Phoenix 시작하기</span>**

    설치가 끝나면 다음과 같이 Phoenix 서버를 시작하세요.

    ```bash
    phoenix serve
    ```

    Phoenix가 로컬에서 시작됩니다. 시작할 때 설정과 수신 대기 중인 주소를 출력합니다. 출력의 끝부분은 다음과 같습니다.

    ```text
    ── 🌐 Server ────────────────────────────────────────────────────────
      Web UI              http://127.0.0.1:6006
      REST API            http://127.0.0.1:6006/v1
      GraphQL API         http://127.0.0.1:6006/graphql
      MCP server          http://127.0.0.1:6006/mcp

    ━━ 📡 Tracing — send traces here ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      ▶ OTLP over gRPC    http://127.0.0.1:4317
      ▶ OTLP over HTTP    http://127.0.0.1:6006/v1/traces

    🚀 Phoenix is up and running — open http://127.0.0.1:6006 to get started.
    ```

3. **<span className="step-title">Phoenix UI 열기</span>**

    Phoenix가 실행되면 터미널에 표시된 링크에서 UI를 바로 열 수 있습니다. 기본적으로 Phoenix UI는 다음 주소에서 사용할 수 있습니다.

    [http://localhost:6006](http://localhost:6006)

    그러면 브라우저에서 Phoenix 대시보드가 열리고, 여기서 트레이스와 다른 기능을 살펴볼 수 있습니다.

    이제 Phoenix가 실행 중입니다. 여기서부터 트레이스를 보내고, 데이터셋을 만들고 업로드하고, 실험을 실행하고, Phoenix가 제공하는 다른 모든 것을 살펴볼 수 있습니다.

    다음으로 [추적을 설정](../../get-started/get-started-tracing.md)해 첫 트레이스를 보내세요.
