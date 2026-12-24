<!-- 원문: https://docs.docker.com/reference/cli/docker/trust/key/load/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker trust key load

| 설명 | 서명용 개인 키 파일 로드 |
| - | - |
| **사용법** | `docker trust key load [OPTIONS] KEYFILE` |

## 설명

`docker trust key load`는 로컬 Docker 신뢰 키 저장소에 개인 키를 추가합니다.

저장소에 서명자를 추가하려면 `docker trust signer add`를 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--name` | `signer` | 로드한 키의 이름 |

## 예제

### 단일 개인 키 로드하기

권한이 `-rw-------`인 개인 키 `alice.pem`의 경우:

```console
$ docker trust key load alice.pem

Loading key from "alice.pem"...
Enter passphrase for new signer key with ID f8097df:
Repeat passphrase for new signer key with ID f8097df:
Successfully imported key from alice.pem
```

이름을 지정하려면 `--name` 플래그를 사용합니다.

```console
$ docker trust key load --name alice-key alice.pem

Loading key from "alice.pem"...
Enter passphrase for new alice-key key with ID f8097df:
Repeat passphrase for new alice-key key with ID f8097df:
Successfully imported key from alice.pem
```
