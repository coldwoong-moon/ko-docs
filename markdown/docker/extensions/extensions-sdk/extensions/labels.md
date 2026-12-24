<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/extensions/labels/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 이미지 레이블

확장은 이미지 레이블을 사용해 제목, 설명, 스크린샷 등의 추가 정보를 제공합니다.

이 정보는 확장의 개요로 표시되어 사용자가 설치 여부를 선택할 수 있게 합니다.

확장의 `Dockerfile`에서 [이미지 레이블](../../../reference/dockerfile.md#label)을 정의할 수 있습니다.

!!! important "Important"

    `Dockerfile`에 **필수** 레이블이 하나라도 빠져 있으면 Docker Desktop은 해당 확장을 유효하지 않은 것으로 간주해 Marketplace에 표시하지 않습니다.

다음은 확장을 빌드할 때 지정할 수 있거나 지정해야 하는 레이블 목록입니다.

| 레이블 | 필수 | 설명 | 예 |
| --- | --- | --- | --- |
| `org.opencontainers.image.title` | 예 | 사람이 읽을 수 있는 이미지 제목(문자열). Docker Desktop의 UI에 표시됩니다. | my-extension |
| `org.opencontainers.image.description` | 예 | 이미지에 패키징된 소프트웨어에 대한 사람이 읽을 수 있는 설명(문자열) | This extension is cool. |
| `org.opencontainers.image.vendor` | 예 | 배포하는 주체, 조직 또는 개인의 이름. | Acme, Inc. |
| `com.docker.desktop.extension.api.version` | 예 | 확장과 호환되는 Docker Extension 관리자의 버전. [유의적 버전](https://semver.org/)을 따라야 합니다. | `0.1.0` 같은 특정 버전 또는 `>= 0.1.0`, `>= 1.4.7, < 2.0` 같은 제약 조건 표현식. 첫 확장이라면 `docker extension version`으로 SDK API 버전을 확인하고 `>= <SDK_API_VERSION>`을 지정할 수 있습니다. |
| `com.docker.desktop.extension.icon` | 예 | 확장 아이콘(형식: .svg .png .jpg) | `https://example.com/assets/image.svg` |
| `com.docker.extension.screenshots` | 예 | 확장의 상세 페이지에서 사용자에게 (메타데이터에 나타나는 순서대로) 표시되는 이미지 URL과 대체 텍스트의 JSON 배열. **참고:** 스크린샷의 권장 크기는 2400x1600픽셀입니다. | `[{"alt":"alternative text for image 1",` `"url":"https://example.com/image1.png"},` `{"alt":"alternative text for image2",` `"url":"https://example.com/image2.jpg"}]` |
| `com.docker.extension.detailed-description` | 예 | 상세 정보 대화 상자에 표시할 확장에 대한 일반 텍스트 또는 HTML 형식의 추가 정보. | `My detailed description` 또는 `<h1>My detailed description</h1>` |
| `com.docker.extension.publisher-url` | 예 | 상세 정보 대화 상자에 표시할 게시자 웹사이트 URL. | `https://example.com` |
| `com.docker.extension.additional-urls` | 아니요 | 확장의 상세 페이지에서 사용자에게 (메타데이터에 나타나는 순서대로) 표시되는 제목과 추가 URL의 JSON 배열. Docker는 해당하는 경우 문서, 지원, 서비스 약관, 개인정보 처리방침 링크를 표시할 것을 권장합니다. | `[{"title":"Documentation","url":"https://example.com/docs"},` `{"title":"Support","url":"https://example.com/bar/support"},` `{"title":"Terms of Service","url":"https://example.com/tos"},` `{"title":"Privacy policy","url":"https://example.com/privacy"}]` |
| `com.docker.extension.changelog` | 예 | 현재 버전의 변경 사항만 담은 일반 텍스트 또는 HTML 형식의 변경 로그. | `Extension changelog` 또는 `<p>Extension changelog<ul>` `<li>New feature A</li>` `<li>Bug fix on feature B</li></ul></p>` |
| `com.docker.extension.account-info` | 아니요 | 확장의 일부 기능을 사용하려면 사용자가 SaaS 플랫폼에 등록해야 하는지 여부. | 등록해야 하면 `required`, 그렇지 않으면 비워 둡니다. |
| `com.docker.extension.categories` | 아니요 | 확장이 속하는 Marketplace 카테고리 목록: `ci-cd`, `container-orchestration`, `cloud-deployment`, `cloud-development`, `database`, `kubernetes`, `networking`, `image-registry`, `security`, `testing-tools`, `utility-tools`,`volumes`. 이 레이블을 지정하지 않으면 사용자가 Extensions Marketplace에서 카테고리로 필터링할 때 확장을 찾을 수 없습니다. 2022년 9월 22일 이전에 Marketplace에 게시된 확장은 Docker가 자동으로 분류했습니다. | 카테고리가 여러 개이면 `kubernetes,security`처럼 쉼표로 구분된 값으로, 하나이면 `kubernetes`처럼 단일 값으로 지정합니다. |

!!! tip "Tip"

    Docker Desktop은 제공된 HTML 콘텐츠에 CSS 스타일을 적용합니다. [Marketplace 안에서](#preview-the-extension-in-the-marketplace) 올바르게 렌더링되는지 확인할 수 있습니다. [스타일 가이드라인](../design/index.md)을 따르는 것을 권장합니다.

## Marketplace에서 확장 미리 보기

이미지 레이블이 예상대로 렌더링되는지 검증할 수 있습니다.

게시되지 않은 확장을 만들어 설치하면 Marketplace의 **Managed** 탭에서 확장을 미리 볼 수 있습니다. 확장 레이블이 목록과 확장의 상세 페이지에서 어떻게 렌더링되는지 확인할 수 있습니다.

> Marketplace에 이미 등록된 확장 미리 보기
>
> Marketplace에 이미 게시된 확장의 로컬 이미지를 예를 들어 `latest` 태그로 설치하면, 로컬 이미지가 "게시되지 않음"으로 감지되지 않습니다.
>
> 이미지에 태그를 다시 지정하면 게시된 확장으로 등록되지 않은 다른 이미지 이름을 사용할 수 있습니다.
> `docker tag org/published-extension unpublished-extension`을 사용한 다음 `docker extension install unpublished-extension`을 사용하세요.
