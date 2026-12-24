<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/down/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose down

| 설명 | 컨테이너, 네트워크 중지 및 제거 |
| - | - |
| **사용법** | `docker compose down [OPTIONS] [SERVICES]` |

## 설명

컨테이너를 중지하고, `up`으로 생성된 컨테이너, 네트워크, 볼륨, 이미지를 제거합니다.

기본적으로 제거되는 항목은 다음뿐입니다.

- Compose 파일에 정의된 서비스의 컨테이너.
- Compose 파일의 networks 섹션에 정의된 네트워크.
- 기본 네트워크(사용된 경우).

external로 정의된 네트워크와 볼륨은 절대 제거되지 않습니다.

익명 볼륨은 기본적으로 제거되지 않습니다. 그러나 안정적인 이름이 없으므로 이후의 `up`에서 자동으로 마운트되지 않습니다. 업데이트 사이에 유지되어야 하는 데이터에는 명시적 경로를 바인드 마운트로 사용하거나 이름 있는 볼륨을 사용하세요.

### pre-start 훅 컨테이너

`pre_start` 수명 주기 훅이 실패하면 Compose는 사후 검사를 위해 해당 컨테이너를 즉시 제거하지 않고 유지합니다. `compose down`은 해체 과정의 일부로 이렇게 유지된 훅 컨테이너를 자동으로 제거하므로 시간이 지나도 쌓이지 않습니다.

`down`을 실행하기 전에 유지된 훅 컨테이너를 나열하려면 다음과 같이 합니다.

```console
$ docker ps -a --filter label=com.docker.compose.hook=pre_start
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--remove-orphans` |  | Compose 파일에 정의되지 않은 서비스의 컨테이너 제거 |
| `--rmi` |  | 서비스가 사용하는 이미지를 제거합니다. "local"은 사용자 지정 태그가 없는 이미지만 제거합니다("local"\|"all") |
| `-t, --timeout` |  | 종료 타임아웃을 초 단위로 지정 |
| `-v, --volumes` |  | Compose 파일의 "volumes" 섹션에 선언된 이름 있는 볼륨과 컨테이너에 연결된 익명 볼륨 제거 |
