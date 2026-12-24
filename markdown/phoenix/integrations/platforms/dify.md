<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/dify | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Dify

Dify의 모니터링 설정에서 Dify 앱의 트레이스를 워크플로 단계, 도구 호출, 세션 데이터와 함께 Phoenix로 보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| 코드 없음 | 워크플로 단계, 도구 호출, 세션 데이터 | Dify의 [내장 Phoenix 추적](https://docs.dify.ai/en/guides/monitoring/integrate-external-ops-tools/integrate-phoenix) |

=== "Dify UI"

    1. **설치**

        [Dify](https://dify.ai/)를 사용하면 로우코드 워크플로와 에이전트로 AI 앱을 만들고, 오케스트레이션하고, 배포할 수 있습니다. Dify가 직접 Phoenix로 트레이스를 보내므로 앱에 아무것도 설치하지 않습니다.

        Dify가 네트워크를 통해 접근할 수 있는 실행 중인 Phoenix가 필요합니다. 로컬, 컨테이너, 자체 인프라에서 실행하려면 [Phoenix 시작하기](../../get-started.md#run-phoenix)를 참고하세요. 로컬 인스턴스는 `http://localhost:6006`에서 제공됩니다.

    2. **Phoenix에 연결**

        Dify에는 `https://phoenix.example.com` 같은 Phoenix 엔드포인트가 필요합니다. Phoenix에 [인증](../../self-hosting/features/authentication.md)이 켜져 있다면 Phoenix의 **Settings** 페이지에서 받은 API 키도 필요합니다.

        1. 모니터링하려는 Dify 애플리케이션을 여세요.
        2. 왼쪽 사이드바에서 **Monitoring**으로 이동하세요.
        3. **Monitoring** 페이지의 **Tracing** 드롭다운에서 Phoenix를 선택하세요.
        4. Phoenix 엔드포인트와 API 키를 입력한 다음 저장하세요. **Monitoring** 페이지에 연결 상태가 표시됩니다.

        <iframe src="https://cdn.iframe.ly/JC08HhsU" title="Configure Phoenix tracing on the Dify Monitoring page"></iframe>

    3. **앱 실행**

        예를 들어 채팅 페이지나 워크플로 페이지에서 평소처럼 Dify 앱을 실행하세요. Dify는 실행마다 트레이스를 Phoenix로 보냅니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 트레이스는 실행의 워크플로 단계, 도구 호출, 세션 데이터를 보여 줍니다. Dify가 캡처하는 데이터는 [Dify 문서](https://docs.dify.ai/en/guides/monitoring/integrate-external-ops-tools/integrate-phoenix)에 나열되어 있습니다.

        ![Phoenix의 Dify 워크플로 트레이스와 스팬 어트리뷰트](../../../../phoenix/img/assets_images_phoenix-dify-traces.png.webp)

## 관련 문서

- **[Langflow](langflow.md)**

- **[n8n](n8n.md)**
