<!-- 원문: https://docs.docker.com/scout/how-tos/configure-cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 환경 변수로 Docker Scout 구성하기

다음 환경 변수를 사용하여 Docker Scout CLI 명령과 이에 대응하는 `docker/scout-cli` 컨테이너 이미지를 구성할 수 있습니다.

| 이름                                    | 형식  | 설명                                                                                 |
| :-------------------------------------- | ------- | :------------------------------------------------------------------------------------------ |
| DOCKER_SCOUT_CACHE_FORMAT               | 문자열  | 로컬 이미지 캐시의 형식. `oci` 또는 `tar` (기본값: `oci`)                     |
| DOCKER_SCOUT_CACHE_DIR                  | 문자열  | 로컬 SBOM 캐시가 저장되는 디렉터리(기본값: `$HOME/.docker/scout`)             |
| DOCKER_SCOUT_NO_CACHE                   | 불리언 | `true`로 설정하면 로컬 SBOM 캐시 사용을 비활성화                                    |
| DOCKER_SCOUT_OFFLINE                    | 불리언 | SBOM을 인덱싱할 때 [오프라인 모드](#offline-mode) 사용                                        |
| DOCKER_SCOUT_REGISTRY_TOKEN             | 문자열  | 이미지를 풀할 때 레지스트리에 인증하기 위한 토큰                                  |
| DOCKER_SCOUT_REGISTRY_USER              | 문자열  | 이미지를 풀할 때 레지스트리에 인증하기 위한 사용자 이름                               |
| DOCKER_SCOUT_REGISTRY_PASSWORD          | 문자열  | 이미지를 풀할 때 레지스트리에 인증하기 위한 비밀번호 또는 개인 액세스 토큰      |
| DOCKER_SCOUT_HUB_USER                   | 문자열  | Docker Scout 백엔드에 인증하기 위한 Docker Hub 사용자 이름                          |
| DOCKER_SCOUT_HUB_PASSWORD               | 문자열  | Docker Scout 백엔드에 인증하기 위한 Docker Hub 비밀번호 또는 개인 액세스 토큰 |
| DOCKER_SCOUT_NEW_VERSION_WARN           | 불리언 | Docker Scout CLI의 새 버전에 대해 경고                                             |
| DOCKER_SCOUT_EXPERIMENTAL_WARN          | 불리언 | 실험적 기능에 대해 경고                                                            |
| DOCKER_SCOUT_EXPERIMENTAL_POLICY_OUTPUT | 불리언 | 정책 평가의 실험적 출력 비활성화                                           |

## 오프라인 모드

정상적으로 작동할 때 Docker Scout는 npm, NuGet, proxy.golang.org와 같은 외부 시스템을 상호 참조하여 이미지에서 발견된 패키지에 대한 추가 정보를 가져옵니다.

`DOCKER_SCOUT_OFFLINE`을 `true`로 설정하면 Docker Scout 이미지 분석이 오프라인 모드로 실행됩니다. 오프라인 모드에서는 Docker Scout가 외부 시스템으로 아웃바운드 요청을 보내지 않습니다.

오프라인 모드를 사용하려면 다음과 같이 합니다.

```console
$ export DOCKER_SCOUT_OFFLINE=true
```
