<!-- 원문: https://docs.docker.com/engine/logging/log_tags/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로그 드라이버 출력 사용자 지정하기

`tag` 로그 옵션은 컨테이너의 로그 메시지를 식별하는 태그의 형식을 지정합니다. 기본적으로 시스템은 컨테이너 ID의 처음 12자를 사용합니다. 이 동작을 재정의하려면 `tag` 옵션을 지정합니다.

```console
$ docker run --log-driver=fluentd --log-opt fluentd-address=myhost.local:24224 --log-opt tag="mailer"
```

Docker는 태그 값을 지정할 때 사용할 수 있는 몇 가지 특수 템플릿 마크업을 지원합니다.

| 마크업             | 설명 |
| ------------------ | ---- |
| `{{.ID}}`          | 컨테이너 ID의 처음 12자입니다. |
| `{{.FullID}}`      | 전체 컨테이너 ID입니다. |
| `{{.Name}}`        | 컨테이너 이름입니다. |
| `{{.ImageID}}`     | 컨테이너 이미지 ID의 처음 12자입니다. |
| `{{.ImageFullID}}` | 컨테이너의 전체 이미지 ID입니다. |
| `{{.ImageName}}`   | 컨테이너가 사용하는 이미지의 이름입니다. |
| `{{.DaemonName}}`  | Docker 프로그램의 이름(`docker`)입니다. |

예를 들어 `--log-opt tag="{{.ImageName}}/{{.Name}}/{{.ID}}"` 값을 지정하면 다음과 같은 `syslog` 로그 줄이 생성됩니다.

```text
Aug  7 18:33:19 HOSTNAME hello-world/foobar/5790672ab6a0[9103]: Hello from Docker.
```

시작 시 시스템은 `container_name` 필드와 태그의 `{{.Name}}`을 설정합니다. `docker rename`으로 컨테이너 이름을 바꿔도 새 이름은 로그 메시지에 반영되지 않습니다. 이 메시지는 계속 원래 컨테이너 이름을 사용합니다.
