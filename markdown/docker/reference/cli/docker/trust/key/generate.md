<!-- 원문: https://docs.docker.com/reference/cli/docker/trust/key/generate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker trust key generate

| 설명 | 서명 키 쌍 생성 및 로드 |
| - | - |
| **사용법** | `docker trust key generate NAME` |

## 설명

`docker trust key generate`는 서명에 사용할 키 쌍을 생성하고 개인 키를 로컬 Docker 신뢰 키 저장소에 로드합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--dir` |  | 키를 생성할 디렉터리, 기본값은 현재 디렉터리 |

## 예제

### 키 쌍 생성하기

```console
$ docker trust key generate alice

Generating key for alice...
Enter passphrase for new alice key with ID 17acf3c:
Repeat passphrase for new alice key with ID 17acf3c:
Successfully generated and loaded private key. Corresponding public key available: alice.pub
$ ls
alice.pub
```

개인 서명 키는 암호문구로 암호화되어 Docker 신뢰 키 저장소에 로드됩니다. 이 키로 서명하기 위한 모든 암호문구 요청에는 제공한 `NAME`이 표시됩니다.

공개 키 구성 요소인 `alice.pub`은 현재 작업 디렉터리에서 사용할 수 있으며, `docker trust signer add`에서 직접 사용할 수 있습니다.

키를 생성할 디렉터리를 지정하려면 `--dir` 인수를 제공합니다.

```console
$ docker trust key generate alice --dir /foo

Generating key for alice...
Enter passphrase for new alice key with ID 17acf3c:
Repeat passphrase for new alice key with ID 17acf3c:
Successfully generated and loaded private key. Corresponding public key available: alice.pub
$ ls /foo
alice.pub
```
