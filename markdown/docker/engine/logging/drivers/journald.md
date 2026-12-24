<!-- 원문: https://docs.docker.com/engine/logging/drivers/journald/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Journald 로깅 드라이버

`journald` 로깅 드라이버는 컨테이너 로그를 [`systemd` 저널](https://www.freedesktop.org/software/systemd/man/systemd-journald.service.html)에 보냅니다. 로그 항목은 `journalctl` 명령, `journal` API, `docker logs` 명령을 사용해 가져올 수 있습니다.

`journald` 로그 드라이버는 로그 메시지 자체의 텍스트 외에도 각 메시지와 함께 다음 메타데이터를 저널에 저장합니다.

| 필드                                 | 설명 |
| :----------------------------------- | :--- |
| `CONTAINER_ID`                       | 12자로 잘린 컨테이너 ID입니다. |
| `CONTAINER_ID_FULL`                  | 64자의 전체 컨테이너 ID입니다. |
| `CONTAINER_NAME`                     | 시작된 시점의 컨테이너 이름입니다. `docker rename`을 사용해 컨테이너 이름을 바꾸면 새 이름이 저널 항목에 반영되지 않습니다. |
| `CONTAINER_TAG`, `SYSLOG_IDENTIFIER` | 컨테이너 태그입니다([로그 태그 옵션 문서](../log_tags.md)). |
| `CONTAINER_PARTIAL_MESSAGE`          | 로그 무결성을 표시하는 필드입니다. 긴 로그 줄의 로깅을 개선합니다. |
| `IMAGE_NAME`                         | 컨테이너 이미지의 이름입니다. |

## 사용법

`journald` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opts` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `journald`로 설정합니다.

```json
{
  "log-driver": "journald"
}
```

변경 사항을 적용하려면 Docker를 다시 시작합니다.

특정 컨테이너의 로깅 드라이버를 구성하려면 `docker run` 명령에 `--log-driver` 플래그를 사용합니다.

```console
$ docker run --log-driver=journald ...
```

## 옵션

추가 `journald` 로깅 드라이버 옵션을 지정하려면 `--log-opt NAME=VALUE` 플래그를 사용합니다.

| 옵션           | 필수 여부 | 설명 |
| :------------- | :-------- | :--- |
| `tag`          | 선택      | journald 로그의 `CONTAINER_TAG`와 `SYSLOG_IDENTIFIER` 값을 설정하는 템플릿을 지정합니다. 로그 태그 형식을 사용자 지정하려면 [로그 태그 옵션 문서](../log_tags.md)를 참고하세요. |
| `labels`       | 선택      | 컨테이너에 해당 레이블이 지정되어 있으면 메시지에 포함해야 하는 레이블 키의 쉼표로 구분된 목록입니다. |
| `labels-regex` | 선택      | labels와 비슷하고 호환됩니다. 로깅 관련 레이블과 일치하는 정규식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다. |
| `env`          | 선택      | 컨테이너에 해당 변수가 지정되어 있으면 메시지에 포함해야 하는 환경 변수 키의 쉼표로 구분된 목록입니다. |
| `env-regex`    | 선택      | `env`와 비슷하고 호환됩니다. 로깅 관련 환경 변수와 일치하는 정규식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다. |

`label`과 `env` 옵션이 충돌하면 `env`의 값이 우선합니다. 각 옵션은 로깅 메시지의 속성에 필드를 추가합니다.

다음은 journald에 로깅하는 데 필요한 로깅 옵션의 예입니다.

```console
$ docker run \
    --log-driver=journald \
    --log-opt labels=location \
    --log-opt env=TEST \
    --env "TEST=false" \
    --label location=west \
    your/application
```

이 구성은 또한 페이로드에 레이블 location과 환경 변수 `TEST`를 포함하도록 드라이버에 지시합니다. `--env "TEST=false"`나 `--label location=west` 인수를 생략하면 해당 키가 journald 로그에 설정되지 않습니다.

## 컨테이너 이름에 대한 참고 사항

`CONTAINER_NAME` 필드에 기록되는 값은 시작할 때 설정된 컨테이너의 이름입니다. `docker rename`을 사용해 컨테이너 이름을 바꾸면 새 이름이 저널 항목에 반영되지 않습니다. 저널 항목은 계속 원래 이름을 사용합니다.

## `journalctl`로 로그 메시지 가져오기

`journalctl` 명령을 사용해 로그 메시지를 가져옵니다. 필터 표현식을 적용해 특정 컨테이너와 연결된 메시지로 가져오는 메시지를 제한할 수 있습니다.

```console
$ sudo journalctl CONTAINER_NAME=webserver
```

추가 필터를 사용해 가져오는 메시지를 더 제한할 수 있습니다. `-b` 플래그는 마지막 시스템 부팅 이후에 생성된 메시지만 가져옵니다.

```console
$ sudo journalctl -b CONTAINER_NAME=webserver
```

`-o` 플래그는 가져온 로그 메시지의 형식을 지정합니다. 로그 메시지를 JSON 형식으로 반환하려면 `-o json`을 사용합니다.

```console
$ sudo journalctl -o json CONTAINER_NAME=webserver
```

### TTY가 활성화된 컨테이너의 로그 보기

컨테이너에 TTY가 활성화되어 있으면 로그 메시지를 가져올 때 출력에 `[10B blob data]`가 표시될 수 있습니다. 줄 끝에 `\r`이 추가되는데, `--all`을 설정하지 않으면 `journalctl`이 이를 자동으로 제거하지 않기 때문입니다.

```console
$ sudo journalctl -b CONTAINER_NAME=webserver --all
```

## `journal` API로 로그 메시지 가져오기

이 예는 `systemd` Python 모듈을 사용해 컨테이너 로그를 가져옵니다.

```python
import systemd.journal

reader = systemd.journal.Reader()
reader.add_match('CONTAINER_NAME=web')

for msg in reader:
    print('{CONTAINER_ID_FULL}: {MESSAGE}'.format(**msg))
```
