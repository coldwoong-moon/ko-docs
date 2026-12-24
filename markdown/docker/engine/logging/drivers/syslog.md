<!-- 원문: https://docs.docker.com/engine/logging/drivers/syslog/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Syslog 로깅 드라이버

`syslog` 로깅 드라이버는 로그를 `syslog` 서버로 라우팅합니다. `syslog` 프로토콜은 원시 문자열을 로그 메시지로 사용하며 제한된 메타데이터 집합을 지원합니다. syslog 메시지가 유효하려면 특정 방식으로 형식을 지정해야 합니다. 유효한 메시지에서 수신자는 다음 정보를 추출할 수 있습니다.

- 우선순위(Priority): `debug`, `warning`, `error`, `info` 같은 로깅 수준
- 타임스탬프(Timestamp): 이벤트가 발생한 시점
- 호스트 이름(Hostname): 이벤트가 발생한 위치
- 기능(Facility): `mail`이나 `kernel`처럼 메시지를 기록한 하위 시스템
- 프로세스 이름과 프로세스 ID(PID): 로그를 생성한 프로세스의 이름과 ID

형식은 [RFC 5424](https://tools.ietf.org/html/rfc5424)에 정의되어 있으며, Docker의 syslog 드라이버는 다음과 같은 방식으로 [ABNF 레퍼런스](https://tools.ietf.org/html/rfc5424#section-6)를 구현합니다.

```text
                TIMESTAMP SP HOSTNAME SP APP-NAME SP PROCID SP MSGID
                    +          +             +           |        +
                    |          |             |           |        |
                    |          |             |           |        |
       +------------+          +----+        |           +----+   +---------+
       v                            v        v                v             v
2017-04-01T17:41:05.616647+08:00 a.vm {taskid:aa,version:} 1787791 {taskid:aa,version:}
```

## 사용법

`syslog` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opt` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `syslog`로 설정하고 `syslog-address` 옵션을 설정합니다. `syslog-address` 옵션은 UDP와 TCP를 모두 지원하며, 이 예에서는 UDP를 사용합니다.

```json
{
  "log-driver": "syslog",
  "log-opts": {
    "syslog-address": "udp://1.2.3.4:1111"
  }
}
```

변경 사항을 적용하려면 Docker를 다시 시작합니다.

!!! note "Note"

    `daemon.json` 구성 파일의 `log-opts` 구성 옵션은 문자열로 제공해야 합니다. 따라서 숫자 값과 부울 값(예: `syslog-tls-skip-verify`의 값)은 따옴표(`"`)로 감싸야 합니다.

`docker container create`나 `docker run`에 `--log-driver` 플래그를 사용해 특정 컨테이너의 로깅 드라이버를 설정할 수 있습니다.

```console
$ docker run \
      --log-driver syslog --log-opt syslog-address=udp://1.2.3.4:1111 \
      alpine echo hello world
```

## 옵션

`syslog` 로깅 드라이버의 옵션으로 다음 로깅 옵션이 지원됩니다. `daemon.json`에서 `log-opts` JSON 배열에 키-값 쌍으로 추가해 기본값으로 설정할 수 있습니다. 컨테이너를 시작할 때 각 옵션에 `--log-opt <key>=<value>` 플래그를 추가해 해당 컨테이너에 설정할 수도 있습니다.

| 옵션                     | 설명 | 예시 값 |
| :----------------------- | :--- | :------ |
| `syslog-address`         | 외부 `syslog` 서버의 주소입니다. URI 지정자는 `[tcp\|udp\|tcp+tls]://host:port`, `unix://path`, `unixgram://path`일 수 있습니다. 전송이 `tcp`, `udp`, `tcp+tls`이면 기본 포트는 `514`입니다. | `--log-opt syslog-address=tcp+tls://192.168.1.3:514`, `--log-opt syslog-address=unix:///tmp/syslog.sock` |
| `syslog-facility`        | 사용할 `syslog` 기능(facility)입니다. 유효한 `syslog` 기능의 번호나 이름일 수 있습니다. [syslog 문서](https://tools.ietf.org/html/rfc5424#section-6.2.1)를 참고하세요. | `--log-opt syslog-facility=daemon` |
| `syslog-tls-ca-cert`     | CA가 서명한 신뢰 인증서의 절대 경로입니다. 주소 프로토콜이 `tcp+tls`가 아니면 무시됩니다. | `--log-opt syslog-tls-ca-cert=/etc/ca-certificates/custom/ca.pem` |
| `syslog-tls-cert`        | TLS 인증서 파일의 절대 경로입니다. 주소 프로토콜이 `tcp+tls`가 아니면 무시됩니다. | `--log-opt syslog-tls-cert=/etc/ca-certificates/custom/cert.pem` |
| `syslog-tls-key`         | TLS 키 파일의 절대 경로입니다. 주소 프로토콜이 `tcp+tls`가 아니면 무시됩니다. | `--log-opt syslog-tls-key=/etc/ca-certificates/custom/key.pem` |
| `syslog-tls-skip-verify` | `true`로 설정하면 `syslog` 데몬에 연결할 때 TLS 검증을 건너뜁니다. 기본값은 `false`입니다. 주소 프로토콜이 `tcp+tls`가 아니면 무시됩니다. | `--log-opt syslog-tls-skip-verify=true` |
| `tag`                    | `syslog` 메시지의 `APP-NAME`에 추가되는 문자열입니다. 기본적으로 Docker는 컨테이너 ID의 처음 12자를 사용해 로그 메시지에 태그를 지정합니다. 로그 태그 형식을 사용자 지정하는 방법은 [로그 태그 옵션 문서](../log_tags.md)를 참고하세요. | `--log-opt tag=mailer` |
| `syslog-format`          | 사용할 `syslog` 메시지 형식입니다. 지정하지 않으면 호스트 이름을 지정하지 않은 로컬 Unix syslog 형식이 사용됩니다. RFC-3164 호환 형식은 `rfc3164`, RFC-5424 호환 형식은 `rfc5424`, 마이크로초 타임스탬프 해상도의 RFC-5424 호환 형식은 `rfc5424micro`를 지정합니다. | `--log-opt syslog-format=rfc5424micro` |
| `labels`                 | Docker 데몬을 시작할 때 적용됩니다. 이 데몬이 허용하는 로깅 관련 레이블의 쉼표로 구분된 목록입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다. | `--log-opt labels=production_status,geo` |
| `labels-regex`           | Docker 데몬을 시작할 때 적용됩니다. `labels`와 비슷하고 호환됩니다. 로깅 관련 레이블과 일치하는 정규식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다. | `--log-opt labels-regex=^(production_status\|geo)` |
| `env`                    | Docker 데몬을 시작할 때 적용됩니다. 이 데몬이 허용하는 로깅 관련 환경 변수의 쉼표로 구분된 목록입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다. | `--log-opt env=os,customer` |
| `env-regex`              | Docker 데몬을 시작할 때 적용됩니다. `env`와 비슷하고 호환됩니다. 로깅 관련 환경 변수와 일치하는 정규식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다. | `--log-opt env-regex=^(os\|customer)` |
