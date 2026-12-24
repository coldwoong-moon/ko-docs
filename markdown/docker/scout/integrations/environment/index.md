<!-- 원문: https://docs.docker.com/scout/integrations/environment/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 환경과 통합하기

Docker Scout를 런타임 환경과 통합하면 실행 중인 워크로드에 대한 인사이트를 얻을 수 있습니다. 이를 통해 배포된 아티팩트의 보안 상태를 실시간으로 파악할 수 있습니다.

Docker Scout에서는 여러 환경을 정의하고 서로 다른 환경에 이미지를 할당할 수 있습니다. 이를 통해 소프트웨어 공급망 전체를 한눈에 볼 수 있고, 스테이징과 프로덕션처럼 환경 간의 차이를 조회하고 비교할 수 있습니다.

환경을 어떻게 정의하고 이름을 붙일지는 직접 결정합니다. 의미가 있고 애플리케이션을 배포하는 방식에 맞는 패턴을 사용하면 됩니다.

## 환경에 할당하기

각 환경에는 여러 이미지에 대한 참조가 들어 있습니다. 이러한 참조는 해당 환경에서 현재 실행 중인 컨테이너를 나타냅니다.

예를 들어 프로덕션에서 `myorg/webapp:3.1`을 실행하고 있다면 해당 태그를 `production` 환경에 할당할 수 있습니다. 스테이징에서는 같은 이미지의 다른 버전을 실행하고 있을 수 있으며, 이 경우 그 버전의 이미지를 `staging` 환경에 할당할 수 있습니다.

Docker Scout에 환경을 추가하는 방법은 다음과 같습니다.

- `docker scout env <environment> <image>` CLI 명령을 사용하여 이미지를 환경에 수동으로 기록합니다.
- 런타임 통합을 활성화하여 환경의 이미지를 자동으로 감지합니다.

Docker Scout는 다음 런타임 통합을 지원합니다.

- [Docker Scout GitHub Action](https://github.com/marketplace/actions/docker-scout#record-an-image-deployed-to-an-environment)
- [CLI 클라이언트](cli.md)

!!! note "Note"

    조직 소유자만 새 환경을 만들고 통합을 설정할 수 있습니다. 또한 Docker Scout는 수동으로 또는 [레지스트리 통합](../index.md#container-registries)을 통해 이미지가 [분석된](../../explore/analysis.md) 경우에만 이미지를 환경에 할당합니다.

## 환경 목록 표시하기

조직에서 사용할 수 있는 모든 환경을 보려면 `docker scout env` 명령을 사용합니다.

```console
$ docker scout env
```

기본적으로 이 명령은 개인 Docker 조직의 모든 환경을 출력합니다. 소속된 다른 조직의 환경 목록을 표시하려면 `--org` 플래그를 사용합니다.

```console
$ docker scout env --org <org>
```

`docker scout config` 명령을 사용하여 기본 조직을 변경할 수 있습니다. 이렇게 하면 `env`뿐만 아니라 모든 `docker scout` 명령의 기본 조직이 변경됩니다.

```console
$ docker scout config organization <org>
```

## 환경 간 비교하기

이미지를 환경에 할당하면 환경과 비교하거나 환경끼리 비교할 수 있습니다. 이는 GitHub 풀 리퀘스트 등에서 PR의 코드로 빌드한 이미지를 스테이징이나 프로덕션의 해당 이미지와 비교할 때 유용합니다.

[`docker scout compare`](../../../reference/cli/docker/scout/compare.md) CLI 명령의 `--to-env` 플래그를 사용하여 스트림과 비교할 수도 있습니다.

```console
$ docker scout compare --to-env production myorg/webapp:latest
```

## 환경의 이미지 보기

환경의 이미지를 보려면 다음과 같이 합니다.

1. Docker Scout Dashboard의 [Images 페이지](https://scout.docker.com/)로 이동합니다.
2. **Environments** 드롭다운 메뉴를 엽니다.
3. 보려는 환경을 선택합니다.

목록에는 선택한 환경에 할당된 모든 이미지가 표시됩니다. 한 환경에 같은 이미지의 여러 버전을 배포했다면 이미지의 모든 버전이 목록에 나타납니다.

또는 `docker scout env` 명령을 사용하여 터미널에서 이미지를 볼 수 있습니다.

```console
$ docker scout env production
docker/scout-demo-service:main@sha256:ef08dca54c4f371e7ea090914f503982e890ec81d22fd29aa3b012351a44e1bc
```

### 일치하지 않는 이미지 태그

**Images** 탭에서 환경을 선택했을 때 목록의 태그는 이미지를 배포할 때 사용한 태그를 나타냅니다. 태그는 변경 가능(mutable)합니다. 즉, 태그가 참조하는 이미지 다이제스트를 바꿀 수 있습니다. Docker Scout가 태그가 오래된 다이제스트를 참조하고 있음을 감지하면 이미지 이름 옆에 경고 아이콘이 표시됩니다.
