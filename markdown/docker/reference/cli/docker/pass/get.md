<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/get/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass get

| 설명 | 키 저장소에서 시크릿 가져오기 |
| - | - |
| **사용법** | `docker pass get NAME [flags]` |

## 설명

로컬 OS 키체인에서 이름으로 지정한 시크릿을 가져와 ID를 출력합니다. 시크릿 값은 마스킹됩니다.

`--reveal`은 시크릿 값을 평문으로 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--reveal` |  | 시크릿 값을 평문으로 표시 |

## 예제

### 값을 마스킹해 시크릿 표시하기:

```console
$ docker pass get POSTGRES_PASSWORD
```

### 시크릿 값을 평문으로 표시하기:

```console
$ docker pass get --reveal POSTGRES_PASSWORD
```
