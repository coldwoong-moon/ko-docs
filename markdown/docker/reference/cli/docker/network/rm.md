<!-- 원문: https://docs.docker.com/reference/cli/docker/network/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network rm

| 설명 | 하나 이상의 네트워크 제거 |
| - | - |
| **사용법** | `docker network rm NETWORK [NETWORK...]` |
| **별칭** | `docker network remove` |

## 설명

이름이나 식별자로 하나 이상의 네트워크를 제거합니다. 네트워크를 제거하려면 먼저 연결된 모든 컨테이너의 연결을 해제해야 합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 네트워크가 없어도 오류를 내지 않기 |

## 예제

### 네트워크 제거하기

이름이 'my-network'인 네트워크를 제거하려면 다음과 같이 합니다.

```console
$ docker network rm my-network
```

### 여러 네트워크 제거하기

단일 `docker network rm` 명령으로 여러 네트워크를 삭제하려면 여러 네트워크 이름이나 ID를 제공합니다. 다음 예제는 ID가 `3695c422697f`인 네트워크와 이름이 `my-network`인 네트워크를 삭제합니다.

```console
$ docker network rm 3695c422697f my-network
```

여러 네트워크를 지정하면 명령은 각 네트워크를 차례로 삭제하려고 시도합니다. 한 네트워크의 삭제가 실패하면 목록의 다음 네트워크로 넘어가 삭제를 시도합니다. 명령은 각 삭제의 성공 또는 실패를 보고합니다.
