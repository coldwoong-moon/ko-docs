<!-- 원문: https://docs.docker.com/reference/cli/docker/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker inspect

| 설명 | Docker 객체에 대한 저수준 정보 반환 |
| - | - |
| **사용법** | `docker inspect [OPTIONS] NAME\|ID [NAME\|ID...]` |

## 설명

docker inspect는 Docker가 제어하는 구성 요소에 대한 자세한 정보를 제공합니다.

기본적으로 `docker inspect`는 결과를 JSON 배열로 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| [`-s, --size`](#size) |  | 타입이 컨테이너이면 전체 파일 크기 표시 |
| [`--type`](#type) |  | 지정한 타입의 객체만 검사 |

## 예제

### 출력 형식 지정(--format) {#format}

형식을 지정하면 각 결과에 대해 지정한 템플릿이 실행됩니다.

Go의 [text/template](https://pkg.go.dev/text/template) 패키지에 형식에 대한 모든 세부 사항이 설명되어 있습니다.

### 대상 타입 지정하기(--type) {#type}

`--type config|container|image|node|network|secret|service|volume|task|plugin`

`docker inspect` 명령은 ID 또는 이름으로 모든 타입의 객체를 매칭합니다. 경우에 따라 여러 타입의 객체(예: 컨테이너와 볼륨)가 같은 이름으로 존재해 결과가 모호해질 수 있습니다.

`docker inspect`를 특정 타입의 객체로 제한하려면 `--type` 옵션을 사용합니다.

다음 예제는 `myvolume`이라는 볼륨을 검사합니다.

```console
$ docker inspect --type=volume myvolume
```

### 컨테이너의 크기 검사하기(-s, --size) {#size}

`--size`(또는 짧은 형식 `-s`) 옵션은 `docker inspect` 출력에 두 개의 필드를 추가합니다. 이 옵션은 컨테이너에서만 동작합니다. 컨테이너가 실행 중일 필요는 없으며 중지된 컨테이너에서도 동작합니다.

```console
$ docker inspect --size mycontainer
```

출력에는 일반 `docker inspect` 명령의 전체 출력과 함께 다음 필드가 추가로 포함됩니다.

- `SizeRootFs`: 컨테이너에 있는 모든 파일의 전체 크기(바이트)입니다.
- `SizeRw`: 이미지와 비교해 컨테이너에서 생성되거나 변경된 파일의
    크기(바이트)입니다.

```console
$ docker run --name database -d redis
3b2cbf074c99db4a0cad35966a9e24d7bc277f5565c17233386589029b7db273
$ docker inspect --size database -f '{{ .SizeRootFs }}'
123125760
$ docker inspect --size database -f '{{ .SizeRw }}'
8192
$ docker exec database fallocate -l 1000 /newfile
$ docker inspect --size database -f '{{ .SizeRw }}'
12288
```

### 인스턴스의 IP 주소 가져오기

대부분의 경우 JSON에서 어떤 필드든 꽤 간단하게 골라낼 수 있습니다.

```console
$ docker inspect --format='{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' $INSTANCE_ID
```

### 인스턴스의 MAC 주소 가져오기

```console
$ docker inspect --format='{{range .NetworkSettings.Networks}}{{.MacAddress}}{{end}}' $INSTANCE_ID
```

### 인스턴스의 로그 경로 가져오기

```console
$ docker inspect --format='{{.LogPath}}' $INSTANCE_ID
```

### 인스턴스의 이미지 이름 가져오기

```console
$ docker inspect --format='{{.Config.Image}}' $INSTANCE_ID
```

### 모든 포트 바인딩 나열하기

결과에 있는 배열과 맵을 반복 처리해 간단한 텍스트 출력을 만들 수 있습니다.

```console
$ docker inspect --format='{{range $p, $conf := .NetworkSettings.Ports}} {{$p}} -> {{with $conf}}{{(index . 0).HostPort}}{{else}}none{{end}} {{end}}' $INSTANCE_ID
```

### 특정 포트 매핑 찾기

필드 이름이 숫자로 시작하면 `.Field` 구문은 동작하지 않지만 템플릿 언어의 `index` 함수는 동작합니다. `.NetworkSettings.Ports` 섹션에는 내부 포트 매핑과 외부 주소/포트 객체 목록을 연결하는 맵이 있습니다. 숫자로 된 공개 포트만 가져오려면 `index`를 사용해 특정 포트 맵을 찾은 다음, 그 안의 첫 번째 객체를 담고 있는 `index` 0을 사용합니다. 그런 다음 `HostPort` 필드를 지정해 공개 주소를 가져옵니다.

```console
$ docker inspect --format='{{(index (index .NetworkSettings.Ports "8787/tcp") 0).HostPort}}' $INSTANCE_ID
```

### JSON 형식으로 하위 섹션 가져오기

다른 필드를 포함하는 구조체인 필드를 요청하면 기본적으로 내부 값의 Go 스타일 덤프가 반환됩니다. Docker는 결과를 JSON 형식으로 가져오는 데 적용할 수 있는 템플릿 함수 `json`을 추가로 제공합니다.

```console
$ docker inspect --format='{{json .Config}}' $INSTANCE_ID
```
