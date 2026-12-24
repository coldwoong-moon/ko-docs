<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin rm

| 설명 | 하나 이상의 플러그인 제거 |
| - | - |
| **사용법** | `docker plugin rm [OPTIONS] PLUGIN [PLUGIN...]` |
| **별칭** | `docker plugin remove` |

## 설명

플러그인을 제거합니다. 활성화된 플러그인은 제거할 수 없으며, 제거하기 전에 [`docker plugin disable`](disable.md)로 비활성화하거나 `--force`를 사용해야 합니다. `--force`는 해당 플러그인을 사용하는 실행 중인 컨테이너의 동작에 영향을 줄 수 있으므로 권장하지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 활성 플러그인을 강제로 제거 |

## 예제

다음 예시는 `sample-volume-plugin:latest` 플러그인을 비활성화하고 제거합니다.

```console
$ docker plugin disable tiborvass/sample-volume-plugin

tiborvass/sample-volume-plugin

$ docker plugin rm tiborvass/sample-volume-plugin:latest

tiborvass/sample-volume-plugin
```
