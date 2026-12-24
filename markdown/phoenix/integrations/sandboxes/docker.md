<!-- 원문: https://arize.com/docs/phoenix/integrations/sandboxes/docker | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Docker Sandboxes

Docker Cloud Sandboxes에서 Phoenix 코드 평가자를 실행합니다.

[**Docker Sandboxes**](https://docs.docker.com/ai/sandboxes-api/)는 Docker가 호스팅하는 격리된 클라우드 샌드박스에서 코드를 실행합니다. Phoenix는 이를 Python 및 TypeScript [코드 평가자](../../evaluation/server-evals/code-evaluators.md)의 호스팅 백엔드로 사용합니다. Python은 `python:3.13-slim` 이미지에서, TypeScript는 `node:24-slim`에서 실행됩니다.

!!! note

    Docker는 Sandboxes API를 실험적으로 표시합니다. 인터페이스와 동작이 변경될 수 있습니다.

## 요구 사항

- 활성 상태인 [Docker Agentic Platform 구독](https://docs.docker.com/agentic-platform/signup/).
- `sandbox:use` 권한이 있는 [개인 액세스 토큰](https://docs.docker.com/security/access-tokens/personal-access-tokens/). 레지스트리 권한만으로는 샌드박스 접근이 허용되지 않습니다.

## 설정

1. Docker 계정 설정에서 `sandbox:use` 권한이 있는 개인 액세스 토큰을 만드세요.
2. **Settings → Sandboxes**에서 Docker ID를 `DOCKER_ID`로, 토큰을 `DOCKER_PAT`로 추가하거나, Phoenix 서버에 환경 변수로 설정하세요.
3. **Sandbox Configurations**에서 **New Sandbox**를 클릭하고 **Docker Sandboxes**를 고른 다음 Python이나 TypeScript를 선택하세요.

## 동작

- **인터넷 접근:** **Deny**는 모든 나가는 트래픽을 차단합니다. Phoenix는 처음 필요할 때 Docker 계정에 `phoenix-deny-all-egress`라는 네트워크 정책을 만들며, 이 정책은 Phoenix가 연결한 샌드박스에만 적용됩니다. **Allow**는 정책을 추가하지 않으므로 Docker 계정의 기본 네트워크 정책이 적용됩니다.
- **의존성**은 샌드박스가 만들어질 때 `pip`이나 `npm`으로 설치되며 인터넷 접근이 필요합니다.
- **환경 변수**는 샌드박스가 만들어질 때 샌드박스에 설정되는 것이 아니라 각 실행에 전달됩니다.
- Phoenix는 사용이 끝나면 각 샌드박스를 삭제합니다. 모든 샌드박스는 10분 후에 만료되기도 합니다.

셀프 호스팅 설정은 [샌드박스 백엔드](../../self-hosting/features/sandbox-runtimes.md)를 참고하세요.
