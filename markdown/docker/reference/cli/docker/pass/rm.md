<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass rm

| 설명 | 로컬 키체인에서 시크릿 제거 |
| - | - |
| **사용법** | `docker pass rm name1 name2 ... [flags]` |

## 설명

로컬 OS 키체인에서 이름을 지정한 시크릿을 하나 이상 제거합니다. 저장된 모든 시크릿을 한 번에 제거하려면 `--all`을 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--all` |  | 모든 시크릿 제거 |

## 예제

### 특정 시크릿 제거:

```console
$ docker pass rm GH_TOKEN
```

### 여러 시크릿 제거:

```console
$ docker pass rm GH_TOKEN NPM_TOKEN
```

### 모든 시크릿 제거:

```console
$ docker pass rm --all
```
