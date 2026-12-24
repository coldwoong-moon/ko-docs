<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/stream/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout stream

| 설명 | 스트림 관리(실험적) |
| - | - |
| **사용법** | `docker scout stream [STREAM] [IMAGE]` |

!!! warning "Warning"

    이 명령은 사용 중단(deprecated)되었습니다.

    향후 Docker 버전에서 제거될 수 있습니다. 자세한 내용은 [Docker 로드맵](https://github.com/docker/roadmap/issues/209)을 참고하세요.

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`docker scout stream` 명령은 배포 스트림을 나열하고 이미지를 스트림에 기록합니다.

기록된 뒤에는 이름으로 스트림을 참조할 수 있습니다. 예를 들어 `docker scout compare` 명령에서 `--to-stream`을 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 기록할 이미지의 플랫폼 |

## 예제

### 기존 스트림 나열하기

```console
$ %[1]s %[2]s
prod-cluster-123
stage-cluster-234
```

### 스트림의 이미지 나열하기

```console
$ %[1]s %[2]s prod-cluster-123
namespace/repo:tag@sha256:9a4df4fadc9bbd44c345e473e0688c2066a6583d4741679494ba9228cfd93e1b
namespace/other-repo:tag@sha256:0001d6ce124855b0a158569c584162097fe0ca8d72519067c2c8e3ce407c580f
```

### 특정 플랫폼에 대해 이미지를 스트림에 기록하기

```console
$ %[1]s %[2]s stage-cluster-234 namespace/repo:stage-latest --platform linux/amd64
✓ Pulled
✓ Successfully recorded namespace/repo:stage-latest in stream stage-cluster-234
```
