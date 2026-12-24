<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/environment/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout environment

| 설명 | 환경 관리(실험적) |
| - | - |
| **사용법** | `docker scout environment [ENVIRONMENT] [IMAGE]` |
| **별칭** | `docker scout env` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`docker scout environment` 명령은 환경을 나열합니다. 이미지 참조를 전달하면 해당 이미지가 지정한 환경에 기록됩니다.

기록된 뒤에는 이름으로 환경을 참조할 수 있습니다. 예를 들어 `docker scout compare` 명령에서 다음과 같이 `production` 환경을 참조할 수 있습니다.

```console
$ docker scout compare --to-env production
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 기록할 이미지의 플랫폼 |

## 예제

### 기존 환경 나열하기

```console
$ docker scout environment
prod
staging
```

### 환경의 이미지 나열하기

```console
$ docker scout environment staging
namespace/repo:tag@sha256:9a4df4fadc9bbd44c345e473e0688c2066a6583d4741679494ba9228cfd93e1b
namespace/other-repo:tag@sha256:0001d6ce124855b0a158569c584162097fe0ca8d72519067c2c8e3ce407c580f
```

### 특정 플랫폼에 대해 이미지를 환경에 기록하기

```console
$ docker scout environment staging namespace/repo:stage-latest --platform linux/amd64
✓ Pulled
✓ Successfully recorded namespace/repo:stage-latest in environment staging
```
