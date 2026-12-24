<!-- 원문: https://docs.docker.com/reference/cli/docker/offload/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker offload rm

| 설명 | Docker Offload 클라우드 샌드박스 제거 |
| - | - |
| **사용법** | `docker offload rm [OPTIONS]` |

## 설명

실행 중이든 일시 중지되었든 클라우드 샌드박스와 그 안의 모든 것이 삭제됩니다. 계정의 모든 머신이 같은 샌드박스를 사용하므로 `rm`은 모든 머신에서 샌드박스를 삭제합니다. 나중을 위해 샌드박스를 유지하려면 대신 `docker offload stop`을 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 확인을 요청하지 않고 제거 |

## 예제

### 샌드박스 제거하기

먼저 확인을 요청합니다.

```console
$ docker offload rm
```

### 확인 없이 샌드박스 제거하기

```console
$ docker offload rm --force
```
