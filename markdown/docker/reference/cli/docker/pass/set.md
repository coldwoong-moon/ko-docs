<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/set/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass set

| 설명 | 시크릿 설정 |
| - | - |
| **사용법** | `docker pass set id[=value] [flags]` |

## 설명

로컬 OS 키체인에 시크릿을 저장합니다. 값을 전달하는 방법은 세 가지입니다.

- `docker pass set NAME`은 표준 입력이 터미널일 때 값을 입력하라는 프롬프트를 표시합니다. 입력하거나 붙여넣은 내용은 가려집니다.
- `... | docker pass set NAME` 또는 `docker pass set NAME < file`은 표준 입력에서 값을 읽습니다. 스크립트에서, 그리고 여러 줄이거나 바이너리인 값에 사용합니다.
- `docker pass set NAME=VALUE`는 값을 인라인으로 설정합니다. 값이 셸 기록에 남으므로 대화형 셸에서는 사용하지 마세요.

기존 시크릿을 덮어쓰려면 `--force`를 전달합니다. 이 플래그가 없으면 macOS(Keychain)는 중복 항목 오류로 거부하지만, Linux(Secret Service)와 Windows(Credential Manager)는 조용히 덮어씁니다. 교체는 원자적으로 이루어집니다. 단, macOS에서는 Keychain API가 새 항목을 추가하기 전에 이전 항목을 삭제하므로 예외입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 기존 시크릿이 이미 있으면 덮어쓰기 |
| `--metadata` |  | 민감하지 않은 key=value 메타데이터(반복 가능) |

## 예제

### 프롬프트에서 값을 입력하거나 붙여넣기:

```console
$ docker pass set POSTGRES_PASSWORD
Enter secret for POSTGRES_PASSWORD: ******************
```

### 다른 명령의 값을 파이프로 전달:

```console
$ printf '%s' my-secret-password | docker pass set POSTGRES_PASSWORD
```

### 파일에서 여러 줄 값 읽기:

```console
$ docker pass set my-cert < cert.pem
```

### 값을 인라인으로 전달:

```console
$ docker pass set POSTGRES_PASSWORD=my-secret-password
```

### 메타데이터 첨부:

```console
$ docker pass set POSTGRES_PASSWORD --metadata owner=alice --metadata expiry=2027-03-01
Enter secret for POSTGRES_PASSWORD: ******************
```

### 값과 메타데이터를 JSON으로 파이프 전달:

```console
$ echo '{"secret":"my-secret-password","metadata":{"owner":"alice"}}' | docker pass set POSTGRES_PASSWORD
```

### 기존 시크릿 덮어쓰기:

```console
$ docker pass set POSTGRES_PASSWORD --force
Enter secret for POSTGRES_PASSWORD: ******************
```
