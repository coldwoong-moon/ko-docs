<!-- 원문: https://docs.docker.com/reference/cli/docker/stack/config/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker stack config

| 설명 | 병합과 보간을 수행한 후 최종 구성 파일 출력 |
| - | - |
| **사용법** | `docker stack config [OPTIONS]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

입력 Compose 파일의 병합과 보간을 수행한 후 최종 Compose 파일을 출력합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-c, --compose-file` |  | Compose 파일의 경로, 또는 표준 입력에서 읽으려면 `-` |
| `--skip-interpolation` |  | 보간을 건너뛰고 병합된 구성만 출력 |

## 예제

다음 명령은 두 Compose 파일의 병합과 보간 결과를 출력합니다.

```console
$ docker stack config --compose-file docker-compose.yml --compose-file docker-compose.prod.yml
```

`--compose-file -`을 사용해 Compose 파일을 표준 입력으로 제공할 수도 있습니다.

```console
$ cat docker-compose.yml | docker stack config --compose-file -
```

### 보간 건너뛰기

경우에 따라 환경 변수의 보간을 건너뛰는 것이 유용할 수 있습니다. 예를 들어 이 명령의 출력을 다시 `stack deploy`로 파이프하려는 경우입니다.

웹 서버의 환경 변수에 리디렉션 경로용 정규식이 있다면, `stack deploy`가 `${1}`을 보간하지 않도록 `$` 기호를 두 개 사용합니다.

```yaml
  service: webserver
  environment:
    REDIRECT_REGEX=http://host/redirect/$${1}
```

보간을 사용하면 `stack config` 명령은 Compose 파일의 환경 변수를 `REDIRECT_REGEX=http://host/redirect/${1}`로 대체하지만, 이를 다시 `stack deploy` 명령으로 파이프하면 다시 보간되어 정의되지 않은 동작이 발생합니다. 따라서 출력을 다시 `stack deploy`로 파이프할 때는 항상 `--skip-interpolation` 옵션을 사용하는 것이 좋습니다.

```console
$ docker stack config --compose-file web.yml --compose-file web.prod.yml --skip-interpolation | docker stack deploy --compose-file -
```
