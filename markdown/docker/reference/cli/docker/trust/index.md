<!-- 원문: https://docs.docker.com/reference/cli/docker/trust/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker trust

| 설명 | Docker 이미지에 대한 신뢰 관리 |
| - | - |
| **사용법** | `docker trust` |

## 설명

Docker 이미지에 대한 신뢰를 관리합니다.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker trust inspect`](inspect.md) | 키와 서명에 대한 저수준 정보 반환 |
| [`docker trust key`](key/index.md) | Docker 이미지 서명용 키 관리 |
| [`docker trust revoke`](revoke.md) | 이미지에 대한 신뢰 제거 |
| [`docker trust sign`](sign.md) | 이미지 서명 |
| [`docker trust signer`](signer/index.md) | Docker 이미지에 서명할 수 있는 엔터티 관리 |
