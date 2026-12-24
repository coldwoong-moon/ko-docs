<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/truefoundry | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# TrueFoundry AI Gateway

앱 코드를 변경하지 않고, 모든 게이트웨이 요청의 트레이스를 OTLP로 Phoenix에 내보내도록 TrueFoundry AI Gateway를 구성합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| 코드 없음 | 모델, 프롬프트, 응답, 토큰 사용량, 지연 시간이 있는 각 게이트웨이 요청의 트레이스 | 게이트웨이의 [OpenTelemetry 트레이스 내보내기](https://www.truefoundry.com/docs/ai-gateway/intro-to-llm-gateway) |

=== "TrueFoundry dashboard"

    1. **설치**

        [TrueFoundry](https://www.truefoundry.com/ai-gateway)는 엔터프라이즈 AI 게이트웨이입니다. 40개가 넘는 제공자의 1000개가 넘는 모델을 하나의 OpenAI 호환 엔드포인트 뒤에 둡니다. 게이트웨이는 OpenTelemetry 네이티브입니다. TrueFoundry 대시보드에서 한 번 구성하면, 게이트웨이를 거치는 **모든** 요청을 트레이스로 Phoenix에 내보냅니다. 앱 코드나 계측을 추가하지 않습니다.

        !!! note

            게이트웨이는 모든 트래픽의 트레이스를 내보낼 수 있습니다. **자체 앱**이 Python에서 게이트웨이로 보내는 호출을 계측하려면 [TrueFoundry LLM 제공자 통합](../llm-providers/truefoundry.md)을 참고하세요.

        게이트웨이는 TrueFoundry의 인프라에서 트레이스를 내보내므로 인터넷을 통해 접근할 수 있는 Phoenix가 필요합니다. 공개 HTTPS 엔드포인트가 있는 [셀프 호스팅 Phoenix](../../self-hosting.md)를 사용하세요. 게이트웨이는 `localhost`에서 실행되는 Phoenix에 접근할 수 없습니다.

        Phoenix의 **Settings** 페이지에서 다음을 복사하세요.

        - **엔드포인트**: `https://phoenix.example.com` 같은 Phoenix의 기본 URL
        - **API 키**: 인증이 켜져 있을 때 필요

    2. **Phoenix에 연결**

        TrueFoundry 대시보드에서 **AI Gateway → Controls → Settings**로 이동하세요. **OTEL Config**까지 스크롤하고 편집 버튼을 클릭하세요. **OTEL Traces Exporter Configuration**을 켠 다음 Phoenix를 가리키게 하세요.

        1. **Config Type**을 **HTTP Configuration**으로 설정하세요.
        2. **Traces Endpoint**를 `https://phoenix.example.com/v1/traces`처럼 Phoenix 엔드포인트 뒤에 `/v1/traces`를 붙인 값으로 설정하세요.
        3. **Encoding**을 **Proto**로 설정하세요. Phoenix는 protobuf 인코딩을 사용하는 HTTP를 통한 OTLP만 받습니다.
        4. **+ Add Headers**를 클릭하고 값이 `Bearer <your-phoenix-api-key>`인 `Authorization` 헤더를 추가하세요. Phoenix에 인증이 켜져 있지 않다면 이 단계를 건너뛰세요.
        5. **Additional Resource Attributes** 아래에 원하는 Phoenix 프로젝트 이름(예: `truefoundry-gateway`)으로 `openinference.project.name`을 추가하세요. 이 값이 없으면 게이트웨이 트레이스는 `default` 프로젝트로 갑니다.
        6. 선택 사항: 프롬프트 내용을 Phoenix에 넣지 않으려면 **Exclude Request Data**를 켜세요. 그러면 게이트웨이가 LLM 및 MCP 요청과 응답 본문을 생략합니다.
        7. **Save**를 클릭하여 트레이스 내보내기를 시작하세요.

    3. **앱 실행**

        평소처럼 게이트웨이를 통해 요청을 보내세요. 게이트웨이가 요청마다 트레이스를 내보냅니다.

    4. **트레이스 확인**

        `openinference.project.name`에 설정한 프로젝트를 여세요. 게이트웨이 활동 직후 트레이스가 나타납니다. 각 트레이스에는 게이트웨이 요청의 모델, 프롬프트, 응답, 토큰 사용량, 지연 시간이 있으며 서비스 이름은 `tfy-llm-gateway`입니다.

        Phoenix에 트레이스가 나타나지 않으면 엔드포인트가 `/v1/traces`로 끝나는지, 인코딩이 **Json**이 아니라 **Proto**인지, `Authorization` 헤더 값이 `Bearer `로 시작하는지 확인하세요. 트레이스가 `default` 프로젝트로 간다면 OTEL 구성이 `openinference.project.name` 리소스 어트리뷰트를 설정하는지 확인하세요.

## 관련 문서

- **[TrueFoundry (Python)](../llm-providers/truefoundry.md)**

- **[Portkey](portkey.md)**
