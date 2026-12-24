<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/enable/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin enable

| 설명 | 플러그인 활성화 |
| - | - |
| **사용법** | `docker plugin enable [OPTIONS] PLUGIN` |

## 설명

플러그인을 활성화합니다. 플러그인을 활성화하려면 먼저 설치되어 있어야 합니다. [`docker plugin install`](install.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--timeout` | `30` | HTTP 클라이언트 타임아웃(초) |

## 예제

다음 예시는 `sample-volume-plugin` 플러그인이 설치되었지만 비활성화된 상태를 보여 줍니다.

```console
$ docker plugin ls

ID            NAME                                    DESCRIPTION                ENABLED
69553ca1d123  tiborvass/sample-volume-plugin:latest   A test plugin for Docker   false
```

플러그인을 활성화하려면 다음 명령을 사용합니다.

```console
$ docker plugin enable tiborvass/sample-volume-plugin

tiborvass/sample-volume-plugin

$ docker plugin ls

ID            NAME                                    DESCRIPTION                ENABLED
69553ca1d123  tiborvass/sample-volume-plugin:latest   A test plugin for Docker   true
```
