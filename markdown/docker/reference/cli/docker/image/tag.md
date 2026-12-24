<!-- 원문: https://docs.docker.com/reference/cli/docker/image/tag/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image tag

| 설명 | SOURCE_IMAGE를 참조하는 TARGET_IMAGE 태그 생성 |
| - | - |
| **사용법** | `docker image tag SOURCE_IMAGE[:TAG] TARGET_IMAGE[:TAG]` |
| **별칭** | `docker tag` |

## 설명

Docker 이미지 참조는 이미지가 저장된 위치와 이미지의 정체성을 나타내는 여러 구성 요소로 이루어집니다. 구성 요소는 다음과 같습니다.

```text
[HOST[:PORT]/]NAMESPACE/REPOSITORY[:TAG]
```

`HOST`
: 이미지가 있는 레지스트리 위치를 지정합니다. 생략하면 Docker는 기본값으로 Docker Hub(`docker.io`)를 사용합니다.

`PORT`
: 필요한 경우 지정하는 레지스트리의 선택적 포트 번호입니다(예: `:5000`).

`NAMESPACE/REPOSITORY`
: 네임스페이스(선택 사항)는 보통 사용자나 조직을 나타냅니다. 저장소는 필수이며 특정 이미지를 식별합니다. 네임스페이스를 생략하면 Docker는 기본값으로 Docker Official Images용으로 예약된 네임스페이스인 `library`를 사용합니다.

`TAG`
: 이미지의 특정 버전이나 변형을 지정하는 데 사용하는 선택적 식별자입니다. 태그를 제공하지 않으면 Docker는 기본값으로 `latest`를 사용합니다.

### 이미지 참조 예

`example.com:5000/team/my-app:2.0`

- 호스트: `example.com`
- 포트: `5000`
- 네임스페이스: `team`
- 저장소: `my-app`
- 태그: `2.0`

`alpine`

- 호스트: `docker.io` (기본값)
- 네임스페이스: `library` (기본값)
- 저장소: `alpine`
- 태그: `latest` (기본값)

이미지 이름의 구조와 규칙에 대한 자세한 내용은 이 형식의 표준 정의인 [Distribution 레퍼런스](https://pkg.go.dev/github.com/distribution/reference#pkg-overview)를 참고하세요.

## 예제

### ID로 참조한 이미지에 태그 지정하기

ID가 `0e5574283393`인 로컬 이미지에 태그 `version1.0`과 함께 `fedora/httpd`로 태그를 지정하려면 다음과 같이 합니다.

```console
$ docker tag 0e5574283393 fedora/httpd:version1.0
```

### 이름으로 참조한 이미지에 태그 지정하기

로컬 이미지 `httpd`에 태그 `version1.0`과 함께 `fedora/httpd`로 태그를 지정하려면 다음과 같이 합니다.

```console
$ docker tag httpd fedora/httpd:version1.0
```

태그 이름을 지정하지 않았으므로 기존 로컬 버전 `httpd:latest`에 대한 별칭이 만들어진다는 점에 유의하세요.

### 이름과 태그로 참조한 이미지에 태그 지정하기

이름이 `httpd`이고 태그가 `test`인 로컬 이미지에 태그 `version1.0.test`와 함께 `fedora/httpd`로 태그를 지정하려면 다음과 같이 합니다.

```console
$ docker tag httpd:test fedora/httpd:version1.0.test
```

### 비공개 레지스트리용 이미지에 태그 지정하기

이미지를 공개 Docker 레지스트리가 아닌 비공개 레지스트리에 푸시하려면 레지스트리 호스트 이름과 포트(필요한 경우)를 포함해야 합니다.

```console
$ docker tag 0e5574283393 myregistryhost:5000/fedora/httpd:version1.0
```
