<!-- 원문: https://docs.docker.com/compose/how-tos/oci-artifact/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 애플리케이션을 OCI 아티팩트로 패키징하고 배포하기

Docker Compose는 [OCI 아티팩트](../../docker-hub/repos/manage/hub-images/oci-artifacts.md) 사용을 지원하므로 컨테이너 레지스트리를 통해 Compose 애플리케이션을 패키징하고 배포할 수 있습니다. 즉 Compose 파일을 컨테이너 이미지와 함께 저장할 수 있어 다중 컨테이너 애플리케이션의 버전을 관리하고, 공유하고, 배포하기가 더 쉬워집니다.

## Compose 애플리케이션을 OCI 아티팩트로 게시하기

Compose 애플리케이션을 OCI 아티팩트로 배포하려면 `docker compose publish` 명령을 사용해 OCI 호환 레지스트리에 게시합니다. 그러면 다른 사람이 레지스트리에서 직접 애플리케이션을 배포할 수 있습니다.

publish 기능은 [몇 가지 제한 사항](#limitations)을 제외하고 재정의, extends, include 같은 Compose의 구성 기능 대부분을 지원합니다.

### 일반적인 단계

1. Compose 애플리케이션의 디렉터리로 이동합니다. `compose.yml` 파일이 들어 있는 디렉터리에 있거나 `-f` 플래그로 Compose 파일을 지정하고 있는지 확인하세요.

2. 터미널에서 Docker 계정으로 로그인해 Docker Hub에 인증합니다.

    ```console
    $ docker login
    ```

3. `docker compose publish` 명령을 사용해 애플리케이션을 OCI 아티팩트로 푸시합니다.

    ```console
    $ docker compose publish username/my-compose-app:latest
    ```

    Compose 파일이 여러 개 있으면 다음을 실행합니다.

    ```console
    $ docker compose -f compose-base.yml -f compose-production.yml publish username/my-compose-app:latest
    ```

### 고급 게시 옵션

게시할 때 추가 옵션을 전달할 수 있습니다.

- `--oci-version`: OCI 버전을 지정합니다(기본값은 자동으로 결정됩니다).
- `--resolve-image-digests`: 이미지 태그를 다이제스트에 고정합니다.
- `--with-env`: 게시된 OCI 아티팩트에 환경 변수를 포함합니다.

Compose는 구성에 민감한 데이터가 없는지 확인하고, 게시할 것인지 확인할 수 있도록 환경 변수를 표시합니다.

```text
...
you are about to publish sensitive data within your OCI artifact.
please double check that you are not leaking sensitive data
AWS Client ID
"services.serviceA.environment.AWS_ACCESS_KEY_ID": xxxxxxxxxx
AWS Secret Key
"services.serviceA.environment.AWS_SECRET_ACCESS_KEY": aws"xxxx/xxxx+xxxx+"
Github authentication
"GITHUB_TOKEN": ghp_xxxxxxxxxx
JSON Web Token
"": xxxxxxx.xxxxxxxx.xxxxxxxx
Private Key
"": -----BEGIN DSA PRIVATE KEY-----
xxxxx
-----END DSA PRIVATE KEY-----
Are you ok to publish these sensitive data? [y/N]:y

you are about to publish environment variables within your OCI artifact.
please double check that you are not leaking sensitive data
Service/Config  serviceA
FOO=bar
Service/Config  serviceB
FOO=bar
QUIX=
BAR=baz
Are you ok to publish these environment variables? [y/N]: 
```

거부하면 레지스트리에 아무것도 보내지 않고 게시 과정이 중지됩니다.

## 제한 사항

Compose 애플리케이션을 OCI 아티팩트로 게시하는 데는 제한 사항이 있습니다. 다음과 같은 Compose 구성은 게시할 수 없습니다.

- 바인드 마운트가 있는 서비스를 포함하는 구성
- `build` 섹션만 있는 서비스를 포함하는 구성
- `include` 속성으로 로컬 파일을 포함하는 구성. 성공적으로 게시하려면 포함된 로컬 파일도 모두 게시되었는지 확인하세요. 원격 `include`가 지원되므로 그런 다음 `include`로 이 파일들을 참조할 수 있습니다.

## OCI 아티팩트 애플리케이션 시작하기

OCI 아티팩트를 사용하는 Docker Compose 애플리케이션을 시작하려면 `-f`(또는 `--file`) 플래그 뒤에 OCI 아티팩트 참조를 붙여 사용합니다. 이렇게 하면 레지스트리에 OCI 아티팩트로 저장된 Compose 파일을 지정할 수 있습니다.

`oci://` 접두사는 Compose 파일을 로컬 파일 시스템에서 로드하지 않고 OCI 호환 레지스트리에서 가져와야 함을 나타냅니다.

```console
$ docker compose -f oci://docker.io/username/my-compose-app:latest up
```

그런 다음 Compose 애플리케이션을 실행하려면 OCI 아티팩트를 가리키는 `-f` 플래그와 함께 `docker compose up` 명령을 사용합니다.

```console
$ docker compose -f oci://docker.io/username/my-compose-app:latest up
```

### 문제 해결

OCI 아티팩트에서 애플리케이션을 실행할 때 악성 애플리케이션을 실행할 위험을 줄이기 위해 Compose는 다음을 확인하도록 요구하는 경고 메시지를 표시할 수 있습니다.

- 사용된 보간 변수와 그 값의 목록
- 애플리케이션이 사용하는 모든 환경 변수의 목록
- OCI 아티팩트 애플리케이션이 다른 원격 자원을 사용하는지 여부(예: [`include`](../../reference/compose-file/include.md)를 통해)

```text
$ REGISTRY=myregistry.com docker compose -f oci://docker.io/username/my-compose-app:latest up

Found the following variables in configuration:
VARIABLE     VALUE                SOURCE        REQUIRED    DEFAULT
REGISTRY     myregistry.com      command-line   yes         
TAG          v1.0                environment    no          latest
DOCKERFILE   Dockerfile          default        no          Dockerfile
API_KEY      <unset>             none           no          

Do you want to proceed with these variables? [Y/n]:y

Warning: This Compose project includes files from remote sources:
- oci://registry.example.com/stack:latest
Remote includes could potentially be malicious. Make sure you trust the source.
Do you want to continue? [y/N]: 
```

애플리케이션 시작에 동의하면 Compose는 OCI 아티팩트의 모든 자원을 내려받은 디렉터리를 표시합니다.

```text
...
Do you want to continue? [y/N]: y

Your compose stack "oci://registry.example.com/stack:latest" is stored in "~/Library/Caches/docker-compose/964e715660d6f6c3b384e05e7338613795f7dcd3613890cfa57e3540353b9d6d"
```

`docker compose publish` 명령은 비대화형 실행을 지원하므로 `-y`(또는 `--yes`) 플래그를 포함해 확인 프롬프트를 건너뛸 수 있습니다.

```console
$ docker compose publish -y username/my-compose-app:latest
```

## 다음 단계

- [Compose의 신뢰 모델 익히기](../trust-model.md)
- [Docker Hub의 OCI 아티팩트 알아보기](../../docker-hub/repos/manage/hub-images/oci-artifacts.md)
- [Compose publish 명령](https://docs.docker.com/reference/cli/docker/compose/publish/)
- [`include` 이해하기](../../reference/compose-file/include.md)
