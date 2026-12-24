<!-- 원문: https://docs.docker.com/engine/extend/plugins_logging/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 로그 드라이버 플러그인

이 문서에서는 Docker용 로깅 드라이버 플러그인을 설명합니다.

로깅 드라이버를 사용하면 컨테이너 로그를 처리하기 위해 다른 서비스로 전달할 수 있습니다. Docker에는 여러 로깅 드라이버가 내장되어 있지만, 내장 드라이버로 모든 사용 사례를 지원할 수는 없습니다. 플러그인을 사용하면 다양한 로깅 서비스의 클라이언트 라이브러리를 Docker 기본 코드베이스에 포함하지 않고도 Docker가 해당 서비스들을 지원할 수 있습니다. 자세한 내용은 [플러그인 문서](legacy_plugins.md)를 참고하세요.

## 로깅 플러그인 만들기

로깅 플러그인의 기본 인터페이스는 다른 플러그인 유형에서 사용하는 것과 동일한 JSON+HTTP RPC 프로토콜을 사용합니다. 로깅 플러그인의 참조 구현은 [예제](https://github.com/cpuguy83/docker-log-driver-test) 플러그인을 참고하세요. 이 예제는 내장 `jsonfilelog` 로그 드라이버를 래핑합니다.

## LogDriver 프로토콜

로깅 플러그인은 플러그인 활성화 중에 `LogDriver`로 등록해야 합니다. 활성화되면 사용자가 플러그인을 로그 드라이버로 지정할 수 있습니다.

로깅 플러그인이 구현해야 하는 HTTP 엔드포인트는 두 가지입니다.

### `/LogDriver.StartLogging`

컨테이너가 시작되고 있으며 플러그인이 해당 컨테이너의 로그를 받기 시작해야 함을 플러그인에 알립니다.

로그는 요청에 정의된 파일을 통해 스트리밍됩니다. Linux에서 이 파일은 FIFO입니다. 로깅 플러그인은 현재 Windows에서 지원되지 않습니다.

요청은 다음과 같습니다.

```json
{
  "File": "/path/to/file/stream",
  "Info": {
          "ContainerID": "123456"
  }
}
```

`File`은 소비해야 하는 로그 스트림의 경로입니다. `StartLogging`을 호출할 때마다, 플러그인이 이전에 이미 로그를 받은 적이 있는 컨테이너라 하더라도 다른 파일 경로가 제공되어야 합니다. 이 파일은 Docker가 무작위로 생성한 이름으로 만듭니다.

`Info`는 로그를 기록하는 컨테이너에 대한 세부 정보입니다. 상당히 자유로운 형식이지만 다음 구조체 정의로 정의됩니다.

```go
type Info struct {
	Config              map[string]string
	ContainerID         string
	ContainerName       string
	ContainerEntrypoint string
	ContainerArgs       []string
	ContainerImageID    string
	ContainerImageName  string
	ContainerCreated    time.Time
	ContainerEnv        []string
	ContainerLabels     map[string]string
	LogPath             string
	DaemonName          string
}
```

이 구조체에는 항상 `ContainerID`가 제공되지만 다른 필드는 비어 있거나 없을 수 있습니다.

응답은 다음과 같습니다.

```json
{
  "Err": ""
}
```

이 요청 중에 오류가 발생하면 응답의 `Err` 필드에 오류 메시지를 추가하세요. 오류가 없으면 빈 응답(`{}`)을 보내거나 `Err` 필드에 빈 값을 보낼 수 있습니다.

이 시점에서 드라이버는 전달받은 파일에서 로그 메시지를 소비하고 있어야 합니다. 메시지를 소비하지 않으면 컨테이너가 stdio 스트림에 쓰려고 할 때 블록될 수 있습니다.

로그 스트림 메시지는 프로토콜 버퍼로 인코딩됩니다. protobuf 정의는 [moby 저장소](https://github.com/moby/moby/blob/master/api/types/plugins/logdriver/entry.proto)에 있습니다.

프로토콜 버퍼는 스스로 구분되지 않으므로 다음 스트림 형식을 사용하여 스트림에서 디코딩해야 합니다.

```text
[size][message]
```

여기서 `size`는 4바이트 빅 엔디언 바이너리로 인코딩된 uint32입니다. 이 경우 `size`는 다음 메시지의 크기를 정의합니다. `message`는 실제 로그 항목입니다.

스트림 인코더/디코더의 golang 참조 구현은 [여기](https://github.com/docker/docker/blob/master/api/types/plugins/logdriver/io.go)에서 확인할 수 있습니다.

### `/LogDriver.StopLogging`

정의된 파일에서 로그 수집을 중지하도록 플러그인에 알립니다. 응답을 받으면 Docker가 파일을 제거합니다. 이 요청에 응답하기 전에 스트림의 모든 로그를 수집해야 합니다. 그렇지 않으면 로그 데이터를 잃을 수 있습니다.

이 엔드포인트에 대한 요청은 컨테이너가 제거되었다는 뜻이 아니라 중지되었다는 뜻일 뿐입니다.

요청은 다음과 같습니다.

```json
{
  "File": "/path/to/file/stream"
}
```

응답은 다음과 같습니다.

```json
{
  "Err": ""
}
```

이 요청 중에 오류가 발생하면 응답의 `Err` 필드에 오류 메시지를 추가하세요. 오류가 없으면 빈 응답(`{}`)을 보내거나 `Err` 필드에 빈 값을 보낼 수 있습니다.

## 선택적 엔드포인트

로깅 플러그인은 두 가지 추가 로깅 엔드포인트를 구현할 수 있습니다.

### `/LogDriver.Capabilities`

로그 드라이버의 기능을 정의합니다. Docker가 정의된 기능을 활용할 수 있으려면 이 엔드포인트를 구현해야 합니다.

요청은 다음과 같습니다.

```json
{}
```

응답은 다음과 같습니다.

```json
{
  "ReadLogs": true
}
```

지원되는 기능은 다음과 같습니다.

- `ReadLogs` - 플러그인이 클라이언트에 로그를 다시 읽어 줄 수 있음을 Docker에
    알립니다. `ReadLogs`를 지원한다고 보고하는 플러그인은
    `/LogDriver.ReadLogs` 엔드포인트를 구현해야 합니다.

### `/LogDriver.ReadLogs`

클라이언트에 로그를 다시 읽어 줍니다. `docker logs <container>`를 호출할 때 사용됩니다.

Docker가 이 엔드포인트를 사용하려면 `/LogDriver.Capabilities`가 호출될 때 플러그인이 이를 명시해야 합니다.

요청은 다음과 같습니다.

```json
{
  "ReadConfig": {},
  "Info": {
    "ContainerID": "123456"
  }
}
```

`ReadConfig`는 읽기 옵션의 목록이며, 다음 golang 구조체로 정의됩니다.

```go
type ReadConfig struct {
	Since  time.Time
	Tail   int
	Follow bool
}
```

- `Since`는 전송해야 하는 가장 오래된 로그를 정의합니다.
- `Tail`은 읽을 줄 수를 정의합니다(예: `tail -n 10` 명령과 같음).
- `Follow`는 기존 로그를 읽은 후에도 클라이언트가 연결을 유지하여
    새 로그 메시지가 들어오는 대로 받으려 한다는 것을 알립니다.

`Info`는 `/LogDriver.StartLogging`에 정의된 것과 같은 타입입니다. 어떤 로그 집합을 읽을지 결정하는 데 사용해야 합니다.

응답은 다음과 같습니다.

```text
{{ log stream }}
```

응답은 플러그인이 Docker에서 소비한 메시지와 같은 형식으로 인코딩된 로그 메시지여야 합니다.
