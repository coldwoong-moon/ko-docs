<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin create

| 설명 | rootfs와 구성으로 플러그인 생성. 플러그인 데이터 디렉터리에는 config.json과 rootfs 디렉터리가 있어야 함 |
| - | - |
| **사용법** | `docker plugin create [OPTIONS] PLUGIN PLUGIN-DATA-DIR` |

## 설명

플러그인을 생성합니다. 플러그인을 생성하기 전에 플러그인의 루트 파일 시스템과 [config.json](../../../../engine/extend/config.md)을 준비합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--compress` |  | gzip으로 컨텍스트 압축 |

## 예제

다음 예시는 샘플 `plugin`을 생성하는 방법을 보여 줍니다.

```console
$ ls -ls /home/pluginDir

total 4
4 -rw-r--r--  1 root root 431 Nov  7 01:40 config.json
0 drwxr-xr-x 19 root root 420 Nov  7 01:40 rootfs

$ docker plugin create plugin /home/pluginDir

plugin

$ docker plugin ls

ID              NAME            DESCRIPTION                  ENABLED
672d8144ec02    plugin:latest   A sample plugin for Docker   false
```

이후 플러그인을 로컬에서 사용하도록 활성화하거나 공개 레지스트리에 푸시할 수 있습니다.
