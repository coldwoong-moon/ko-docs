<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/run/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass run

| 설명 | `se://` 환경 참조를 해석하여 명령 실행 |
| - | - |
| **사용법** | `docker pass run -- CMD [ARGS...] [flags]` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

현재 환경(및 `--env-file`과 `--env` 입력)에서 값이 정확히 `se://<ID|pattern>`인 변수를 검색합니다. 각 참조는 secrets-engine 데몬을 통해 해석되고, 해석된 값은 자식 프로세스로 전달됩니다. 여러 시크릿이 일치하면 첫 번째 일치 항목이 사용됩니다. `--env`는 `--env-file`을 재정의하며, 둘 다 프로세스 환경을 재정의합니다. 자식 프로세스는 표준 입력, 표준 출력, 표준 오류를 상속합니다.

secrets-engine 데몬(Docker Desktop)이 실행 중이어야 합니다.

해석할 수 없는 참조가 하나라도 있으면 자식 프로세스가 시작되기 전에 명령이 실패하고 0이 아닌 코드로 종료됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-e, --env` |  | 환경 변수를 `KEY=VALUE`로 설정. 값은 se:// 참조일 수 있음. 반복 가능하며 --env-file과 프로세스 환경을 재정의 |
| `--env-file` |  | dotenv 형식의 파일에서 환경 변수 읽기. 반복 가능하며 나중 파일이 앞선 파일과 프로세스 환경을 재정의 |

## 예제

### 환경에 시크릿 하나를 넣어 명령 실행:

```console
$ docker pass run -e GH_TOKEN=se://gh-token -- gh repo list
```

### 셸 스크립트에 여러 시크릿 전달(스크립트는 다른 변수와 똑같이 읽음):

```console
$ docker pass run -e DB_PASSWORD=se://myapp/password -e API_KEY=se://myapp/api-key -- ./deploy.sh
```

### dotenv 파일의 참조 해석:

```console
$ docker pass run --env-file .env -- ./deploy.sh
```

### 인라인 셸(작은따옴표를 쓰면 `$DB_PASSWORD`를 자식 셸이 확장하도록 남겨 둠):

```console
$ docker pass run -e DB_PASSWORD=se://myapp/password -- sh -c 'pg_dump "postgres://app:$DB_PASSWORD@db/app" > backup.sql'
```

### 와일드카드 패턴(처음 일치하는 시크릿 사용):

```console
$ docker pass run -e DB_PASSWORD=se://*/password -- ./deploy.sh
```

### 호출하는 환경에 이미 있는 참조도 해석됨:

```console
$ GH_TOKEN=se://gh-token docker pass run -- gh repo list
```

### 소스 결합(`--env`는 `--env-file`을 재정의하고, 나중 파일은 앞선 파일을 재정의하며, 모두 프로세스 환경을 재정의):

```console
$ docker pass run --env-file .env --env-file .env.local -e DB_PASSWORD=se://myapp/postgres/password -- ./deploy.sh
```
