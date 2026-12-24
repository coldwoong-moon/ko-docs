<!-- 원문: https://docs.docker.com/engine/logging/drivers/awslogs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Amazon CloudWatch Logs 로깅 드라이버

`awslogs` 로깅 드라이버는 컨테이너 로그를 [Amazon CloudWatch Logs](https://aws.amazon.com/cloudwatch/details/#log-monitoring)로 보냅니다. 로그 항목은 [AWS Management Console](https://console.aws.amazon.com/cloudwatch/home#logs:)이나 [AWS SDK와 명령줄 도구](https://docs.aws.amazon.com/cli/latest/reference/logs/index.html)로 가져올 수 있습니다.

## 사용법

`awslogs` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opt` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `awslogs`로 설정하고 `awslogs-region` 옵션을 설정합니다.

```json
{
  "log-driver": "awslogs",
  "log-opts": {
    "awslogs-region": "us-east-1"
  }
}
```

변경 사항을 적용하려면 Docker를 다시 시작합니다.

`docker run`에 `--log-driver` 옵션을 사용해 특정 컨테이너의 로깅 드라이버를 설정할 수 있습니다.

```console
$ docker run --log-driver=awslogs ...
```

Docker Compose를 사용한다면 다음 선언 예를 사용해 `awslogs`를 설정합니다.

```yaml
myservice:
  logging:
    driver: awslogs
    options:
      awslogs-region: us-east-1
```

## Amazon CloudWatch Logs 옵션

`daemon.json`에 로깅 옵션을 추가해 Docker 전체의 기본값을 설정하거나, 컨테이너를 시작할 때 `--log-opt NAME=VALUE` 플래그를 사용해 Amazon CloudWatch Logs 로깅 드라이버 옵션을 지정할 수 있습니다.

### awslogs-region

`awslogs` 로깅 드라이버는 Docker 로그를 특정 리전으로 보냅니다. `awslogs-region` 로그 옵션이나 `AWS_REGION` 환경 변수를 사용해 리전을 설정합니다. 기본적으로 Docker 데몬이 EC2 인스턴스에서 실행되고 리전이 설정되어 있지 않으면 드라이버는 인스턴스의 리전을 사용합니다.

```console
$ docker run --log-driver=awslogs --log-opt awslogs-region=us-east-1 ...
```

### awslogs-endpoint

기본적으로 Docker는 `awslogs-region` 로그 옵션이나 감지된 리전을 사용해 원격 CloudWatch Logs API 엔드포인트를 구성합니다. 기본 엔드포인트를 제공한 엔드포인트로 재정의하려면 `awslogs-endpoint` 로그 옵션을 사용합니다.

!!! note "Note"

    `awslogs-region` 로그 옵션이나 감지된 리전은 서명에 사용하는 리전을 제어합니다. `awslogs-endpoint`로 지정한 엔드포인트가 다른 리전을 사용하면 서명 오류가 발생할 수 있습니다.

### awslogs-group

`awslogs` 로깅 드라이버에는 [로그 그룹](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html)을 지정해야 합니다. `awslogs-group` 로그 옵션으로 로그 그룹을 지정할 수 있습니다.

```console
$ docker run --log-driver=awslogs --log-opt awslogs-region=us-east-1 --log-opt awslogs-group=myLogGroup ...
```

### awslogs-stream

사용할 [로그 스트림](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html)을 구성하려면 `awslogs-stream` 로그 옵션을 지정할 수 있습니다. 지정하지 않으면 컨테이너 ID가 로그 스트림으로 사용됩니다.

!!! note "Note"

    주어진 로그 그룹 안의 로그 스트림은 한 번에 하나의 컨테이너만 사용해야 합니다. 같은 로그 스트림을 여러 컨테이너에서 동시에 사용하면 로깅 성능이 저하될 수 있습니다.

### awslogs-create-group

로그 그룹이 없으면 로그 드라이버는 기본적으로 오류를 반환합니다. 그러나 `awslogs-create-group`을 `true`로 설정하면 필요할 때 로그 그룹을 자동으로 만들 수 있습니다. `awslogs-create-group` 옵션의 기본값은 `false`입니다.

```console
$ docker run \
    --log-driver=awslogs \
    --log-opt awslogs-region=us-east-1 \
    --log-opt awslogs-group=myLogGroup \
    --log-opt awslogs-create-group=true \
    ...
```

!!! note "Note"

    `awslogs-create-group`을 사용하기 전에 AWS IAM 정책에 `logs:CreateLogGroup` 권한이 포함되어 있어야 합니다.

### awslogs-create-stream

기본적으로 로그 드라이버는 컨테이너 로그를 보존하는 데 사용하는 AWS CloudWatch Logs 스트림을 만듭니다.

로그 스트림 생성을 비활성화하려면 `awslogs-create-stream`을 `false`로 설정합니다. 비활성화하면 Docker 데몬은 로그 스트림이 이미 있다고 가정합니다. 이 설정은 다른 프로세스가 로그 스트림 생성을 처리해 중복된 AWS CloudWatch Logs API 호출을 피할 때 유용합니다.

`awslogs-create-stream`이 `false`로 설정되어 있고 로그 스트림이 없으면 컨테이너 런타임 중에 CloudWatch에 로그를 보존하지 못하며, 데몬 로그에 `Failed to put log events` 오류 메시지가 나타납니다.

```console
$ docker run \
    --log-driver=awslogs \
    --log-opt awslogs-region=us-east-1 \
    --log-opt awslogs-group=myLogGroup \
    --log-opt awslogs-stream=myLogStream \
    --log-opt awslogs-create-stream=false \
    ...
```

### awslogs-datetime-format

`awslogs-datetime-format` 옵션은 [Python `strftime` 형식](https://strftime.org)으로 여러 줄 시작 패턴을 정의합니다. 로그 메시지는 패턴과 일치하는 한 줄과 패턴과 일치하지 않는 이후의 줄로 구성됩니다. 따라서 일치하는 줄이 로그 메시지 사이의 구분자입니다.

이 형식을 사용하는 사례 중 하나는 스택 덤프 같은 출력을 구문 분석하는 것입니다. 그렇지 않으면 이런 출력이 여러 항목으로 기록될 수 있습니다. 올바른 패턴을 사용하면 단일 항목으로 캡처할 수 있습니다.

`awslogs-datetime-format`과 `awslogs-multiline-pattern`이 모두 구성되어 있으면 항상 이 옵션이 우선합니다.

!!! note "Note"

    여러 줄 로깅은 모든 로그 메시지에 대해 정규 표현식 구문 분석과 일치 검사를 수행하므로 로깅 성능에 부정적인 영향을 줄 수 있습니다.

새 로그 메시지가 타임스탬프로 시작하는 다음 로그 스트림을 살펴보세요.

```console
[May 01, 2017 19:00:01] A message was logged
[May 01, 2017 19:00:04] Another multi-line message was logged
Some random message
with some random words
[May 01, 2017 19:01:32] Another message was logged
```

이 형식은 `strftime` 표현식 `[%b %d, %Y %H:%M:%S]`로 나타낼 수 있으며, `awslogs-datetime-format` 값을 이 표현식으로 설정할 수 있습니다.

```console
$ docker run \
    --log-driver=awslogs \
    --log-opt awslogs-region=us-east-1 \
    --log-opt awslogs-group=myLogGroup \
    --log-opt awslogs-datetime-format='\[%b %d, %Y %H:%M:%S\]' \
    ...
```

이렇게 하면 로그가 다음과 같은 CloudWatch 로그 이벤트로 구문 분석됩니다.

```console
# First event
[May 01, 2017 19:00:01] A message was logged

# Second event
[May 01, 2017 19:00:04] Another multi-line message was logged
Some random message
with some random words

# Third event
[May 01, 2017 19:01:32] Another message was logged
```

다음 `strftime` 코드가 지원됩니다.

| 코드 | 의미                                                             | 예       |
| :--- | :--------------------------------------------------------------- | :------- |
| `%a` | 요일의 축약된 이름입니다.                                        | Mon      |
| `%A` | 요일의 전체 이름입니다.                                          | Monday   |
| `%w` | 10진수로 나타낸 요일입니다. 0은 일요일이고 6은 토요일입니다.     | 0        |
| `%d` | 0으로 채운 10진수로 나타낸 월의 날짜입니다.                      | 08       |
| `%b` | 월의 축약된 이름입니다.                                          | Feb      |
| `%B` | 월의 전체 이름입니다.                                            | February |
| `%m` | 0으로 채운 10진수로 나타낸 월입니다.                             | 02       |
| `%Y` | 세기를 포함해 10진수로 나타낸 연도입니다.                        | 2008     |
| `%y` | 세기 없이 0으로 채운 10진수로 나타낸 연도입니다.                 | 08       |
| `%H` | 0으로 채운 10진수로 나타낸 시(24시간제)입니다.                   | 19       |
| `%I` | 0으로 채운 10진수로 나타낸 시(12시간제)입니다.                   | 07       |
| `%p` | AM 또는 PM입니다.                                                | AM       |
| `%M` | 0으로 채운 10진수로 나타낸 분입니다.                             | 57       |
| `%S` | 0으로 채운 10진수로 나타낸 초입니다.                             | 04       |
| `%f` | 0으로 채운 10진수로 나타낸 마이크로초입니다.                     | 000345   |
| `%z` | +HHMM 또는 -HHMM 형식의 UTC 오프셋입니다.                        | +1300    |
| `%Z` | 시간대 이름입니다.                                               | PST      |
| `%j` | 0으로 채운 10진수로 나타낸 연중 날짜입니다.                      | 363      |

또한 `strftime`에 속하지 않는 다음 코드도 지원됩니다.

| 코드 | 의미                                                                 | 예       |
| :--- | :------------------------------------------------------------------- | :------- |
| `%L` | 앞에 마침표가 붙고 0으로 채운 10진수로 나타낸 밀리초입니다.          | .123     |

### awslogs-multiline-pattern

`awslogs-multiline-pattern` 옵션은 정규 표현식을 사용해 여러 줄 시작 패턴을 정의합니다. 로그 메시지는 패턴과 일치하는 한 줄과 패턴과 일치하지 않는 이후의 줄로 구성됩니다. 따라서 일치하는 줄이 로그 메시지 사이의 구분자입니다.

`awslogs-datetime-format`도 구성되어 있으면 이 옵션은 무시됩니다.

!!! note "Note"

    여러 줄 로깅은 모든 로그 메시지에 대해 정규 표현식 구문 분석과 일치 검사를 수행합니다. 이는 로깅 성능에 부정적인 영향을 줄 수 있습니다.

각 로그 메시지가 `INFO` 패턴으로 시작해야 하는 다음 로그 스트림을 살펴보세요.

```console
INFO A message was logged
INFO Another multi-line message was logged
     Some random message
INFO Another message was logged
```

정규 표현식 `^INFO`를 사용할 수 있습니다.

```console
$ docker run \
    --log-driver=awslogs \
    --log-opt awslogs-region=us-east-1 \
    --log-opt awslogs-group=myLogGroup \
    --log-opt awslogs-multiline-pattern='^INFO' \
    ...
```

이렇게 하면 로그가 다음과 같은 CloudWatch 로그 이벤트로 구문 분석됩니다.

```console
# First event
INFO A message was logged

# Second event
INFO Another multi-line message was logged
     Some random message

# Third event
INFO Another message was logged
```

### tag

`awslogs-stream` 옵션 대신 `tag`를 지정합니다. `tag`는 `{{.ID}}`, `{{.FullID}}`, `{{.Name}}` `docker.{{.ID}}` 같은 Go 템플릿 마크업을 해석합니다. 지원되는 템플릿 치환에 대한 자세한 내용은 [태그 옵션 문서](../log_tags.md)를 참고하세요.

`awslogs-stream`과 `tag`를 모두 지정하면 `awslogs-stream`에 제공한 값이 `tag`로 지정한 템플릿을 재정의합니다.

지정하지 않으면 컨테이너 ID가 로그 스트림으로 사용됩니다.

!!! note "Note"

    CloudWatch 로그 API는 로그 이름에 `:`을 지원하지 않습니다. Docker 이미지는 `alpine:latest`처럼 `IMAGE:TAG` 형식이므로, `{{ .ImageName }}`을 태그로 사용할 때 문제가 발생할 수 있습니다. 템플릿 마크업을 사용해 올바른 형식을 얻을 수 있습니다. 이미지 이름과 컨테이너 ID의 처음 12자를 얻으려면 다음을 사용할 수 있습니다.

    ```bash
    --log-opt tag='{{ with split .ImageName ":" }}{{join . "_"}}{{end}}-{{.ID}}'
    ```

    출력은 `alpine_latest-bf0072049c76`과 같습니다.

### awslogs-force-flush-interval-seconds

`awslogs` 드라이버는 로그를 주기적으로 CloudWatch에 플러시합니다.

`awslogs-force-flush-interval-seconds` 옵션은 로그 플러시 간격(초)을 변경합니다.

기본값은 5초입니다.

### awslogs-max-buffered-events

`awslogs` 드라이버는 로그를 버퍼링합니다.

`awslogs-max-buffered-events` 옵션은 로그 버퍼 크기를 변경합니다.

기본값은 4K입니다.

## 자격 증명

`awslogs` 로깅 드라이버를 사용하려면 Docker 데몬에 AWS 자격 증명을 제공해야 합니다. `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN` 환경 변수, 기본 AWS 공유 자격 증명 파일(root 사용자의 `~/.aws/credentials`), 또는 Amazon EC2 인스턴스에서 Docker 데몬을 실행하는 경우 Amazon EC2 인스턴스 프로필로 이 자격 증명을 제공할 수 있습니다.

!!! note "Note"

    Docker는 컨테이너가 시작될 때 AWS 자격 증명을 읽습니다. 임시 자격 증명이 있는 공유 AWS 자격 증명 파일을 사용하는 경우, 나중에 파일을 업데이트해도 실행 중인 컨테이너가 사용하는 자격 증명은 자동으로 업데이트되지 않습니다. 임시 자격 증명이 만료되면 Amazon CloudWatch Logs로 로그를 전송하지 못할 수 있습니다. 자격 증명을 새로 고친 다음 컨테이너를 다시 시작해 Docker가 업데이트된 값을 로드할 수 있게 하세요.

자격 증명에는 다음 예와 같이 `logs:CreateLogStream`과 `logs:PutLogEvents` 작업을 허용하는 정책이 적용되어 있어야 합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Action": ["logs:CreateLogStream", "logs:PutLogEvents"],
      "Effect": "Allow",
      "Resource": "*"
    }
  ]
}
```
