<!-- 원문: https://docs.docker.com/sandboxes-api/http-api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes REST API

어떤 HTTP 클라이언트에서든 샌드박스를 만들고, 명령을 실행하고, 출력을 읽을 수 있습니다. 이러한 요청은 컴퓨터와 Cloud에서 같은 `/v0` 경로를 사용합니다. `/v0` API는 실험적이며 호환성을 깨는 변경이 도입될 수 있습니다.

## 첫 요청 보내기

일회용 로컬 샌드박스에서 `echo`를 실행하려면 [REST API 빠른 시작](get-started.md)을 따라 해 보세요. Cloud 샌드박스로 작업하려면 [bearer 토큰을 발급](../authentication.md#http-api)받아 `https://public-api.docker.com`으로 요청을 보내세요.

## 엔드포인트 찾아보기

요청 필드, 응답 스키마, OpenAPI 다운로드는 [API 레퍼런스](https://docs.docker.com/reference/api/sandboxes/latest/)에서 확인할 수 있습니다. 샌드박스가 실행되는 위치에 따라 달라지는 작업은 [기능 지원 여부](../cloud-vs-local.md)를 확인하세요.

통합에서 사용 중단된 Sandboxes API를 사용한다면 [레거시 API 레퍼런스](https://docs.docker.com/reference/api/sandboxes/legacy/)를 참고하세요.
