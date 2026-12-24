<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/pull/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose pull

| 설명 | 서비스 이미지 풀 |
| - | - |
| **사용법** | `docker compose pull [OPTIONS] [SERVICE...]` |

## 설명

`compose.yaml` 파일에 정의된 서비스와 연결된 이미지를 풀하지만, 해당 이미지를 기반으로 컨테이너를 시작하지는 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--ignore-buildable` |  | 빌드할 수 있는 이미지 무시 |
| `--ignore-pull-failures` |  | 가능한 이미지를 풀하고 풀에 실패한 이미지는 무시 |
| `--include-deps` |  | 의존성으로 선언된 서비스도 풀 |
| `--policy` |  | 풀 정책 적용("missing"\|"always") |
| `-q, --quiet` |  | 진행 상황 정보를 출력하지 않고 풀 |

## 예제

다음 `compose.yaml`을 살펴보세요.

```yaml
services:
  db:
    image: postgres
  web:
    build: .
    command: bundle exec rails s -p 3000 -b '0.0.0.0'
    volumes:
      - .:/myapp
    ports:
      - "3000:3000"
    depends_on:
      - db
```

서비스를 정의하는 `compose.yaml` 파일과 같은 디렉터리에서 `docker compose pull ServiceName`을 실행하면 Docker는 연결된 이미지를 풀합니다. 예를 들어 예제에서 db 서비스로 구성된 postgres 이미지를 가져오려면 `docker compose pull db`를 실행합니다.

```console
$ docker compose pull db
[+] Running 1/15
 ⠸ db Pulling                                                             12.4s
   ⠿ 45b42c59be33 Already exists                                           0.0s
   ⠹ 40adec129f1a Downloading  3.374MB/4.178MB                             9.3s
   ⠹ b4c431d00c78 Download complete                                        9.3s
   ⠹ 2696974e2815 Download complete                                        9.3s
   ⠹ 564b77596399 Downloading  5.622MB/7.965MB                             9.3s
   ⠹ 5044045cf6f2 Downloading  216.7kB/391.1kB                             9.3s
   ⠹ d736e67e6ac3 Waiting                                                  9.3s
   ⠹ 390c1c9a5ae4 Waiting                                                  9.3s
   ⠹ c0e62f172284 Waiting                                                  9.3s
   ⠹ ebcdc659c5bf Waiting                                                  9.3s
   ⠹ 29be22cb3acc Waiting                                                  9.3s
   ⠹ f63c47038e66 Waiting                                                  9.3s
   ⠹ 77a0c198cde5 Waiting                                                  9.3s
   ⠹ c8752d5b785c Waiting                                                  9.3s
```

`docker compose pull`은 build 섹션이 있는 서비스의 이미지도 풀하려고 시도합니다. 풀이 실패하면 이 서비스 이미지를 빌드해야 한다고 알려 줍니다. `--ignore-buildable` 플래그를 설정하여 이를 건너뛸 수 있습니다.
