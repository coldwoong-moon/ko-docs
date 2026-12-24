<!-- 원문: https://docs.docker.com/reference/cli/docker/context/export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context export

| 설명 | 컨텍스트를 tar 아카이브 FILE 또는 STDOUT의 tar 스트림으로 내보내기 |
| - | - |
| **사용법** | `docker context export [OPTIONS] CONTEXT [FILE\|-]` |

## 설명

컨텍스트를 파일로 내보냅니다. 이 파일은 이후 `docker context import`로 사용할 수 있습니다.

기본 출력 파일 이름은 `<CONTEXT>.dockercontext`입니다. `STDOUT`으로 내보내려면 다음 예와 같이 파일 이름으로 `-`를 사용합니다.

```console
$ docker context export my-context -
```
