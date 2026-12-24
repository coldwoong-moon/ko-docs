<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/legacy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 레거시 HTTP API 예제

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../../apis.md)를 참고하세요.

다음 예제는 레거시 `/api` 엔드포인트를 호출합니다. `/apis` 엔드포인트를 사용하는 예제는 [HTTP API 예제](../index.md)를 참고하세요.

- [cURL 예제](curl-examples.md)
- [토큰과 대시보드 만들기](create-api-tokens-for-org.md)
