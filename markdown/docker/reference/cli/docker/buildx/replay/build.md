<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/replay/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx replay build

| 설명 | 출처와 고정된 재료에서 이미지 재빌드 |
| - | - |
| **사용법** | `docker buildx replay build [OPTIONS] SUBJECT` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`replay build`는 기존 대상(subject)에 첨부된 출처 증명에서 이미지를 재구성합니다.

재현 모드는 소스를 해석하는 방식을 제어합니다.

- `materials` (기본값)는 모든 소스를 출처에 기록된 다이제스트로
    고정합니다. 기록되지 않았거나 내용이 변경된 소스가 있으면 빌드가
    실패합니다.
- `frontend`는 기록된 프런트엔드와 옵션을 재현하지만 소스는
    다시 해석하므로, 결과가 원래 빌드와 다를 수 있습니다.

재현된 빌드는 새로운 출처 증명이나 SBOM 증명을 추가하지 않습니다. `mode=delete`를 사용하는 로컬 출력은 지원되지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--dry-run` |  | solve나 내보내기 없이 재현 계획 출력 |
| `--format` | `pretty` | dry-run 출력 형식 지정(`pretty` \| `json`) |
| `--load` |  | `--output=type=docker`의 축약형 |
| `--network` |  | RUN 명령어의 네트워크 모드(`default` \| `none`, 기본값은 원래 빌드의 모드) |
| `-o, --output` |  | 출력 대상(형식: `type=local,dest=path`) |
| `--platform` |  | 재현할 대상의 플랫폼(기본값은 대상의 유일한 플랫폼 또는 빌더의 기본 플랫폼) |
| `--progress` | `auto` | 진행 상황 출력 유형 설정(`auto` \| `plain` \| `tty` \| `quiet` \| `rawjson`) |
| `--push` |  | `--output=type=registry,unpack=false`의 축약형 |
| `--replay-mode` | `materials` | 재현 모드(`materials` \| `frontend`) |
| `--secret` |  | 재현된 빌드에 노출할 시크릿(형식: `id=mysecret[,src=/local/secret]`) |
| `--ssh` |  | 노출할 SSH 에이전트 소켓 또는 키(형식: `default\|<id>[=<socket>\|<key>[,<key>]]`) |
| `-t, --tag` |  | 이미지 식별자(형식: `[registry/]repository[:tag]`) |

## 예제

### 레지스트리 이미지를 재현하고 OCI tar로 내보내기

```console
docker buildx replay build docker-image://example.com/app@sha256:deadbeef \
  --output=type=oci,dest=replay.oci.tar
```

### 재현을 dry-run으로 실행하여 계획 검사

```console
docker buildx replay build docker-image://example.com/app@sha256:deadbeef --dry-run --format=json | jq
```

dry-run은 실제 재현과 같은 검사를 실행하므로, 재현할 수 없는 대상은 빌드가 시작되기 전에 실패합니다.
