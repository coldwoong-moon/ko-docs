<!-- 원문: https://docs.docker.com/desktop/enterprise/allow-list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 허용 목록

**대상:** 관리자

이 페이지에는 조직에서 Docker Desktop이 올바르게 작동하도록 방화벽 허용 목록에 추가해야 하는 도메인 URL이 나와 있습니다.

## 허용할 도메인 URL

| 도메인                                                                              | 설명                                  |
| ------------------------------------------------------------------------------------ | -------------------------------------------- |
| <https://notify.bugsnag.com>                                                           | 오류 보고                                |
| <https://sessions.bugsnag.com>                                                         | 오류 보고                                |
| <https://auth.docker.io>                                                               | 인증                               |
| <https://cdn.auth0.com>                                                                | 인증                               |
| <https://login.docker.com>                                                             | 인증                               |
| <https://auth.docker.com>                                                              | 인증                               |
| <https://desktop.docker.com>                                                           | 업데이트                                       |
| <https://hub.docker.com>                                                               | Docker Hub                                   |
| <https://registry-1.docker.io>                                                         | Docker 풀/푸시                             |
| <https://production.cloudfront.docker.com>                                             | Docker 풀/푸시                             |
| <https://docker-pinata-support.s3.amazonaws.com>                                       | 문제 해결                              |
| <https://api.dso.docker.com>                                                           | Docker Scout 서비스                         |
| <https://api.docker.com>                                                               | 새 API                                      |
| <https://api.offload.docker.com>                                                       | Docker Offload                               |
| <https://api.sandboxes-cloud.docker.com>                                               | Docker Offload                               |
| <https://dhi.io>                                                                       | Docker Hardened Images                       |
| <https://registry.scout.docker.com>                                                    | DHI 증명(attestation)용 Docker Scout 레지스트리   |
| <https://ai-backend-service.docker.com>                                                | [Gordon](../../ai/gordon/index.md)       |
