<!-- 원문: https://docs.docker.com/reference/cli/docker/container/cp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container cp

| 설명 | 컨테이너와 로컬 파일 시스템 간에 파일/폴더 복사 |
| - | - |
| **사용법** | `docker container cp [OPTIONS] CONTAINER:SRC_PATH DEST_PATH\|- 	docker cp [OPTIONS] SRC_PATH\|- CONTAINER:DEST_PATH` |
| **별칭** | `docker cp` |

## 설명

`docker cp` 유틸리티는 `SRC_PATH`의 내용을 `DEST_PATH`로 복사합니다. 컨테이너의 파일 시스템에서 로컬 머신으로, 또는 반대로 로컬 파일 시스템에서 컨테이너로 복사할 수 있습니다. `SRC_PATH` 또는 `DEST_PATH`에 `-`를 지정하면 `STDIN`에서 또는 `STDOUT`으로 tar 아카이브를 스트리밍할 수도 있습니다. `CONTAINER`는 실행 중이거나 중지된 컨테이너일 수 있습니다. `SRC_PATH` 또는 `DEST_PATH`는 파일이나 디렉터리일 수 있습니다.

`docker cp` 명령은 컨테이너 경로가 컨테이너의 `/`(루트) 디렉터리를 기준으로 한다고 가정합니다. 즉, 맨 앞의 슬래시는 선택 사항입니다. 이 명령은 `compassionate_darwin:/tmp/foo/myfile.txt`와 `compassionate_darwin:tmp/foo/myfile.txt`를 동일하게 취급합니다. 로컬 머신 경로는 절대 값이나 상대 값일 수 있습니다. 이 명령은 로컬 머신의 상대 경로를 `docker cp`가 실행되는 현재 작업 디렉터리를 기준으로 해석합니다.

`cp` 명령은 가능한 경우 권한을 유지하면서 디렉터리를 재귀적으로 복사한다는 점에서 Unix `cp -a` 명령처럼 동작합니다. 소유권은 대상의 사용자와 기본 그룹으로 설정됩니다. 예를 들어 컨테이너로 복사된 파일은 루트 사용자의 `UID:GID`로 생성됩니다. 로컬 머신으로 복사된 파일은 `docker cp` 명령을 호출한 사용자의 `UID:GID`로 생성됩니다. 그러나 `-a` 옵션을 지정하면 `docker cp`는 소유권을 소스의 사용자와 기본 그룹으로 설정합니다. `-L` 옵션을 지정하면 `docker cp`는 `SRC_PATH`의 모든 심볼릭 링크를 따라갑니다. `docker cp`는 `DEST_PATH`의 부모 디렉터리가 없어도 이를 생성하지 않습니다.

경로 구분자가 `/`이고 첫 번째 인수가 `SRC_PATH`, 두 번째 인수가 `DEST_PATH`라고 할 때 동작은 다음과 같습니다.

- `SRC_PATH`가 파일을 지정하는 경우

    - `DEST_PATH`가 존재하지 않는 경우

        - 파일이 `DEST_PATH`에 생성된 파일로 저장됩니다

    - `DEST_PATH`가 존재하지 않고 `/`로 끝나는 경우

        - 오류 조건: 대상 디렉터리가 존재해야 합니다.

    - `DEST_PATH`가 존재하고 파일인 경우

        - 대상이 소스 파일의 내용으로 덮어써집니다

    - `DEST_PATH`가 존재하고 디렉터리인 경우

        - 파일이 `SRC_PATH`의 basename을 사용하여 이 디렉터리로
            복사됩니다

- `SRC_PATH`가 디렉터리를 지정하는 경우

    - `DEST_PATH`가 존재하지 않는 경우

        - `DEST_PATH`가 디렉터리로 생성되고 소스 디렉터리의 *내용*이
            이 디렉터리로 복사됩니다

    - `DEST_PATH`가 존재하고 파일인 경우

        - 오류 조건: 디렉터리를 파일로 복사할 수 없습니다

    - `DEST_PATH`가 존재하고 디렉터리인 경우

        - `SRC_PATH`가 `/.`(즉, *슬래시* 다음에 *점*)으로 끝나지 않는 경우

            - 소스 디렉터리가 이 디렉터리로 복사됩니다

        - `SRC_PATH`가 `/.`(즉, *슬래시* 다음에 *점*)으로 끝나는 경우

            - 소스 디렉터리의 *내용*이 이 디렉터리로
                복사됩니다

이 명령을 사용하려면 위 규칙에 따라 `SRC_PATH`와 `DEST_PATH`가 존재해야 합니다. `SRC_PATH`가 로컬이고 심볼릭 링크이면 기본적으로 대상이 아니라 심볼릭 링크가 복사됩니다. 링크가 아니라 링크 대상을 복사하려면 `-L` 옵션을 지정합니다.

콜론(`:`)은 `CONTAINER`와 그 경로 사이의 구분자로 사용됩니다. 로컬 머신의 `SRC_PATH` 또는 `DEST_PATH`에 경로를 지정할 때도 `:`를 사용할 수 있습니다(예: `file:name.txt`). 로컬 머신 경로에 `:`를 사용하는 경우 다음 예와 같이 상대 경로나 절대 경로를 명시해야 합니다.

```text
`/path/to/file:name.txt` or `./file:name.txt`
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --archive` |  | 아카이브 모드(모든 uid/gid 정보 복사) |
| `-L, --follow-link` |  | SRC_PATH의 심볼릭 링크를 항상 따라감 |
| `-q, --quiet` |  | 복사 중 진행 상황 출력을 숨깁니다. 연결된 터미널이 없으면 진행 상황 출력이 자동으로 숨겨집니다 |

## 예제

로컬 파일을 컨테이너로 복사합니다.

```console
$ docker cp ./some_file CONTAINER:/work
```

컨테이너의 파일을 로컬 경로로 복사합니다.

```console
$ docker cp CONTAINER:/var/logs/ /tmp/app_logs
```

컨테이너의 파일을 표준 출력으로 복사합니다. `cp` 명령은 tar 스트림을 생성한다는 점에 유의하세요.

```console
$ docker cp CONTAINER:/var/logs/app.log - | tar x -O | grep "ERROR"
```

### 특수한 경우

`/proc`, `/sys`, `/dev`, [tmpfs](run.md#tmpfs) 아래의 리소스나 사용자가 컨테이너에 생성한 마운트와 같은 특정 시스템 파일은 복사할 수 없습니다. 그러나 `docker exec`에서 `tar`를 수동으로 실행하면 이러한 파일도 복사할 수 있습니다. 다음 두 예제는 서로 다른 방식으로 같은 작업을 수행합니다(`SRC_PATH`와 `DEST_PATH`가 디렉터리라고 가정합니다).

```console
$ docker exec CONTAINER tar Ccf $(dirname SRC_PATH) - $(basename SRC_PATH) | tar Cxf DEST_PATH -
```

```console
$ tar Ccf $(dirname SRC_PATH) - $(basename SRC_PATH) | docker exec -i CONTAINER tar Cxf DEST_PATH -
```

`SRC_PATH`로 `-`를 사용하면 `STDIN`의 내용을 tar 아카이브로 스트리밍합니다. 이 명령은 tar의 내용을 컨테이너 파일 시스템의 `DEST_PATH`에 압축 해제합니다. 이 경우 `DEST_PATH`는 디렉터리를 지정해야 합니다. `DEST_PATH`로 `-`를 사용하면 리소스의 내용을 tar 아카이브로 `STDOUT`에 스트리밍합니다.
