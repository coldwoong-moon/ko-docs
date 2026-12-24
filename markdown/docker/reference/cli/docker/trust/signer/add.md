<!-- 원문: https://docs.docker.com/reference/cli/docker/trust/signer/add/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker trust signer add

| 설명 | 서명자 추가 |
| - | - |
| **사용법** | `docker trust signer add OPTIONS NAME REPOSITORY [REPOSITORY...]` |

## 설명

`docker trust signer add`는 서명된 저장소에 서명자를 추가합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--key` |  | 서명자의 공개 키 파일 경로 |

## 예제

### 저장소에 서명자 추가하기

이 저장소에 새 서명자 `alice`를 추가하려면 다음과 같이 합니다.

```console
$ docker trust inspect --pretty example/trust-demo

No signatures for example/trust-demo


List of signers and their keys:

SIGNER              KEYS
bob                 5600f5ab76a2

Administrative keys for example/trust-demo:
Repository Key: 642692c14c9fc399da523a5f4e24fe306a0a6ee1cc79a10e4555b3c6ab02f71e
Root Key:       3cb2228f6561e58f46dbc4cda4fcaff9d5ef22e865a94636f82450d1d2234949
```

`docker trust signer add`로 `alice`를 추가합니다.

```console
$ docker trust signer add alice example/trust-demo --key alice.crt
  Adding signer "alice" to example/trust-demo...
  Enter passphrase for repository key with ID 642692c:
Successfully added signer: alice to example/trust-demo
```

이제 `docker trust inspect --pretty`에 `alice`가 유효한 서명자로 나열됩니다.

```console
$ docker trust inspect --pretty example/trust-demo

No signatures for example/trust-demo


List of signers and their keys:

SIGNER              KEYS
alice               05e87edcaecb
bob                 5600f5ab76a2

Administrative keys for example/trust-demo:
Repository Key: 642692c14c9fc399da523a5f4e24fe306a0a6ee1cc79a10e4555b3c6ab02f71e
Root Key:       3cb2228f6561e58f46dbc4cda4fcaff9d5ef22e865a94636f82450d1d2234949
```
