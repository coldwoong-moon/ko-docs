<!-- 원문: https://docs.aiohttp.org/en/stable/contributing.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기여하기

([Instructions for aiohttp admins](https://docs.aiohttp.org/en/stable/contributing-admins.html))

## 기여자를 위한 안내

[GitHub](https://github.com/aio-libs/aiohttp) 저장소를 복제하려면 링크를 열고 웹 페이지 오른쪽 위 메뉴의 “Fork” 버튼을 누르세요.

요즘은 모두가 git과 github를 다루는 방법을 알고 계시리라 생각합니다 :)

작업 흐름은 아주 단순합니다.

> 0. 이 문서의 최신 버전을 읽고 있는지 확인하세요. 최신 버전은 [GitHub](https://github.com/aio-libs/aiohttp) 저장소의 `docs` 하위 디렉터리에 있습니다.
> 1. `--recurse-submodules` 인수를 사용하여 [GitHub](https://github.com/aio-libs/aiohttp) 저장소를 복제합니다
> 2. 필요한 개발 환경으로 컴퓨터를 설정합니다
> 3. 변경 작업을 합니다
> 4. 모든 테스트가 통과하는지 확인합니다
> 5. `CHANGES` 폴더에 파일을 추가합니다(방법은 [Changelog update](#changelog-update)를 참고하세요).
> 6. 자신의 aiohttp 복제본에 변경 사항을 커밋합니다
> 7. 복제본의 github 페이지에서 master 브랜치를 대상으로 풀 리퀘스트를 만듭니다
> 8. 필요하면 릴리스된 aiohttp 버전에 버그 수정을 반영하기 위한 백포트 풀 리퀘스트를 만듭니다.

참고

이 프로젝트는 *GitHub Merge* 버튼에 *Squash-and-Merge* 전략을 사용합니다.

이는 기본적으로 풀 리퀘스트를 *master* 브랜치에 대해 **리베이스할 필요가 없다**는 뜻입니다. 필요하면 *master*를 작업 사본(포크)에 `git merge`하기만 하면 됩니다. PR이 승인되면 풀 리퀘스트는 자동으로 단일 커밋으로 스쿼시됩니다.

참고

GitHub 이슈와 풀 리퀘스트 스레드는 1년 동안 최근 활동이 없으면 자동으로 잠깁니다. 관련 버그는 [새 이슈](https://github.com/aio-libs/aiohttp/issues/new)를 열어 주세요.

잠긴 토론에 중요한 내용이 있다고 생각되면 해당 발췌문을 새 이슈에 포함해 주세요.

## aiohttp 테스트 스위트를 실행하기 위한 전제 조건

테스트를 실행할 때는 python 가상 환경을 사용해야 합니다.

가상 환경을 만드는 방법은 여러 가지입니다.

*virtualenv*를 사용하고 싶다면 다음을 실행하세요.

```shell
$ cd aiohttp
$ virtualenv --python=`which python3` venv
$ . venv/bin/activate
```

표준 python *venv*의 경우:

```shell
$ cd aiohttp
$ python3 -m venv venv
$ . venv/bin/activate
```

*virtualenvwrapper*의 경우:

```shell
$ cd aiohttp
$ mkvirtualenv --python=`which python3` aiohttp
```

*pyvenv* 같은 다른 도구도 있지만, 이제 기본 원칙은 아실 것입니다. python3 가상 환경을 만들고 활성화하세요.

그런 다음 개발에 필요한 라이브러리를 설치하세요.

```shell
$ pip install -r requirements/dev.txt
```

참고

현재 개발 도구는 `make`에 의존하며 Unix OS를 가정합니다. Windows 컴퓨터에서 aiohttp에 기여하고 싶다면, 같은 안내를 사용할 수 있도록 [WSL을 설정](https://docs.microsoft.com/en-us/windows/wsl/install-win10)하는 것이 아마 가장 쉬운 방법일 것입니다. 그렇게 할 수 없거나 동작하지 않으면, 함께 해결책을 찾을 수 있도록 저희에게 연락해 주세요.

pre-commit 훅을 설치하세요.

```shell
$ pre-commit install
```

경고

테스트 스위트 안에서 임시 `print()`, `pdb` 또는 `ipdb`를 사용할 계획이라면, 기본적으로 활성화되어 있는 병렬 `pytest-xdist` 워커 없이 `-s`로 실행하세요.

```shell
$ pytest tests -s --numprocesses=0
```

그러면 출력을 캡처하지 않고 테스트를 실행할 수 있습니다.

축하합니다. 이제 테스트 스위트를 실행할 준비가 되었습니다!

## LLHTTP

소스에서 aiohttp를 빌드할 때는 기본적으로 순수 Python 파서가 사용됩니다. 더 나은 성능을 원한다면 성능이 더 높은 C 파서를 빌드할 수 있습니다.

이 `llhttp` 파서를 빌드하려면 먼저 하위 모듈을 가져오거나 갱신하세요(더 새로운 릴리스로 갱신하려면 `--remote`를 추가하세요):

```python
git submodule update --init --recursive
```

그런 다음 `llhttp`를 빌드하세요:

```python
cd vendor/llhttp/
npm ci
make
```

그런 다음 우리의 파서를 빌드하세요:

```python
cd -
make cythonize
```

이제 `python -m build` 또는 `pip install -e .`로 빌드하거나 설치할 수 있습니다

## 자동 포매터 실행하기

이 프로젝트는 소스 코드 스타일을 유지하기 위해 [black](https://pypi.python.org/pypi/black) + [isort](https://pypi.python.org/pypi/isort) 포매터를 사용합니다. 변경할 때마다 테스트를 시작하기 전에 make fmt를 실행하세요.

> ```shell
> $ make fmt
> ```

## aiohttp 테스트 스위트 실행하기

모든 전제 조건을 충족했으면 다음 명령을 입력하여 테스트를 실행할 수 있습니다.

```shell
$ make test
```

이 명령은 먼저 *린터*를 실행합니다(죄송하지만 pyflakes, black, isort 또는 mypy 오류가 있는 풀 리퀘스트는 받지 않습니다).

*린트*가 성공하면 테스트가 실행됩니다.

생성된 출력을 살펴봐 주세요.

추가 텍스트(print 문 등)는 모두 제거해야 합니다.

## 코드 커버리지

우리는 커버리지 결과를 분석하는 데 없어서는 안 될 도구로 *codecov.io*를 사용합니다. master 브랜치, 기록, 풀 리퀘스트 등의 커버리지 보고서를 보려면 <https://codecov.io/gh/aio-libs/aiohttp> 를 방문하세요.

이를 어떻게 사용하는지 실제 PR의 예로 설명하겠습니다. PR에서 테스트가 실행되면 *codecov*가 게시한 댓글이 보입니다. 여기서 가장 중요하게 확인할 것은 보고서에 새로 누락되었거나 부분적으로만 실행된 줄이 있는지 여부입니다.

![../../../aiohttp/_images/contributing-cov-comment.svg](../../aiohttp/_images/contributing-cov-comment.svg)

여기서 이 PR은 누락 1개와 부분 실행 2개를 새로 만들었습니다. 이제 댓글 헤더의 링크를 클릭하여 전체 보고서를 엽니다.

![Codecov 보고서](../../aiohttp/_images/contributing-cov-header.svg)

이제 ‘Files changed’ 아래의 diff를 살펴보면 부분 실행된 줄 하나를 찾을 수 있습니다.

![부분적으로만 커버된 while 루프.](../../aiohttp/_images/contributing-cov-partial.svg)

이 경우 while 루프는 우리 테스트에서 결코 건너뛰어지지 않습니다. 이는 아마 테스트를 작성할 만한 가치가 없으므로(그리고 어차피 일어날 수 없는 상황일 수도 있으므로) 그대로 둡니다.

아직 부분 실행 하나와 누락 하나가 남아 있으므로 ‘Indirect changes’ 탭으로 전환하여 그곳의 diff를 살펴봅니다. 이번에는 나머지 2줄을 찾습니다.

![더 이상 커버되지 않는 if 문.](../../aiohttp/_images/contributing-cov-miss.svg)

PR을 검토한 결과, 변경으로 인해 해당 조건에서 이 메서드가 결코 호출되지 않으므로 이 코드가 더 이상 필요하지 않다는 것을 알 수 있습니다. 이 보고서 덕분에 코드베이스에서 성능이 매우 중요한 부분의 중복 코드를 제거할 수 있었습니다(이 검사는 들어오는 모든 요청마다, 아마도 여러 번 실행되었을 것입니다).

팁

때로는 *codecov.io*의 diff가 이치에 맞지 않을 수 있습니다. 이는 보통 브랜치가 master와 동기화되지 않았기 때문입니다. master를 브랜치에 병합해 보면 문제가 해결될 가능성이 높습니다. 그래도 안 되면 다음 섹션의 설명대로 로컬에서 커버리지를 확인해 보세요.

## 기타 도구

브라우저 확장 <https://docs.codecov.io/docs/browser-extension> 도 *GitHub Pull Request* 검토 페이지의 *Files Changed* 탭에서 커버리지를 바로 분석할 수 있는 유용한 도구입니다.

`make cov-dev`를 사용하거나 `pytest`에 `--cov-report=html`을 추가하여 로컬에서 커버리지 보고서를 만들 수도 있습니다.

이 명령은 테스트 스위트를 실행하고 커버리지 정보를 수집합니다. 완료되면 다음을 열어 커버리지 결과를 볼 수 있습니다: `` `console $ python -m webbrowser -n file://"$(pwd)"/htmlcov/index.html ` ``

## 문서

우리는 문서 개선을 권장합니다.

문서 변경에 관한 풀 리퀘스트를 만들기 전에 다음을 실행하세요.

```shell
$ make doc
```

완료되면 인덱스 html 페이지 `open file:///.../aiohttp/docs/_build/html/index.html`을 출력합니다.

링크로 이동하여 문서 변경 사항이 제대로 보이는지 확인하세요.

## 맞춤법 검사

문서의 맞춤법 검사기를 실행하는 데 `pyenchant`와 `sphinxcontrib-spelling`을 사용합니다.

```shell
$ make doc-spelling
```

안타깝게도 MacOS X에서 맞춤법 검사기를 실행하는 데는 문제가 있습니다.

Linux 컴퓨터에서 맞춤법 검사기를 실행하려면 먼저 설치해야 합니다.

```shell
$ sudo apt-get install enchant
$ pip install sphinxcontrib-spelling
```

## 풀 리퀘스트 준비하기

풀 리퀘스트를 만들 때는 변경 사항에 대한 짧은 요약과 PR이 해결하려는 이슈 티켓에 대한 참조를 포함해 주세요. 코드 변경이 있는 모든 PR에는 테스트가 포함되어야 합니다. 모든 변경에는 변경 이력 항목이 포함되어야 합니다.

## 변경 이력 갱신

### PR에 변경 사항 메모 추가하기

새 버전의 소프트웨어로 업데이트하는 것이 최종 사용자에게 어떤 영향을 주는지에 대한 소식 기록을 유지하는 것은 매우 중요합니다. 그래서 우리는 [Towncrier philosophy](https://towncrier.readthedocs.io/en/stable/#philosophy)에 따라 풀 리퀘스트에서 변경 조각 파일을 반드시 수집합니다.

누군가 변경을 하면 최종 사용자에게 영향을 주는 부분을, 그들에게 유용한 정보만 담아 기록해야 한다는 것이 기본 생각입니다. 그러면 유지 관리자가 새 릴리스를 게시할 때 이 기록을 자동으로 사용하여 해당 버전의 변경 이력을 구성합니다. 불필요한 저수준 구현 관련 세부 사항을 포함하면 대부분의 경우 최종 사용자에게 특별히 유용하지 않은 잡음이 생긴다는 점을 이해하는 것이 중요합니다. 따라서 그러한 세부 사항은 변경 이력이 아니라 Git 기록에 남겨야 합니다.

### 좋습니다! 그러면 뉴스 조각은 어떻게 추가하나요?

`aiohttp`는 변경 이력 관리에 [towncrier](https://pypi.org/project/towncrier/)를 사용합니다. PR에 관한 변경 메모를 제출하려면 `CHANGES/` 폴더에 텍스트 파일을 추가하세요. 이 PR을 적용하면 최종 사용자가 프로젝트와 상호 작용하는 방식이 어떻게 달라지는지에 대한 설명이 들어 있어야 합니다. 보통 한 문장이면 충분하지만, 사용자가 그 의미를 이해하는 데 필요하다고 생각되는 세부 사항은 얼마든지 추가해도 됩니다.

조각의 텍스트에는 **과거 시제를 사용하세요**. 다른 조각과 합쳐져, 라이브러리의 특정 버전에서 *이전 버전 이후* **무엇이 바뀌었는지**를 독자에게 알려 주는 “뉴스 요약”의 일부가 되기 때문입니다. 또한 코드(인라인 또는 블록)를 강조하거나 문서의 일부 또는 외부 사이트로 연결할 때는 *reStructuredText* 구문을 사용해야 합니다. 다만 뉴스 파일을 렌더링할 때 *towncrier*가 영향을 받는 모든 이슈에 대한 참조를 자동으로 추가하므로, 여기서 이슈나 PR 번호를 참조할 필요는 없습니다. 변경에 서명하고 싶다면 끝에 `` -- by :user:`github-username` ``를 자유롭게 추가하세요(`github-username`은 자신의 것으로 바꾸세요!).

마지막으로, Towncrier가 이해하는 규칙에 따라 파일 이름을 지으세요. 이슈나 PR의 번호로 시작하고 그 뒤에 점을 붙인 다음, `feature`, `doc`, `contrib` 등의 패치 유형을 추가하고, 접미사로 `.rst`를 붙여야 합니다. 조각을 두 개 이상 추가해야 한다면 유형과 접미사 사이에 선택적 순번(또 다른 마침표로 구분)을 추가할 수 있습니다.

일반적으로 이름은 `<pr_number>.<category>.rst` 패턴을 따르며, 범주는 다음과 같습니다.

- `bugfix`: 부적절하고 원치 않는 동작으로 판단한 것에 대한 버그 수정으로, 사전에 합의된 기대에 맞게 릴리스에서 바로잡은 것입니다.
- `feature`: 새로운 동작, 공개 API. 그런 종류의 것들입니다.
- `deprecation`: 향후의 API 제거와 호환성을 깨는 동작 변경에 대한 선언입니다.
- `breaking`: 공개된 무언가가 호환성을 깨는 방식으로 제거되는 경우입니다. 이전 릴리스에서 사용 중단되었을 수 있습니다.
- `doc`: 문서 구조나 빌드 과정의 주목할 만한 갱신입니다.
- `packaging`: 명확하지 않은 부작용과 도구에 관한, 하위 배포자를 위한 메모입니다. 테스트 호출 시 고려 사항과 런타임 가정의 변경입니다.
- `contrib`: 기여자 경험에 영향을 주는 것들입니다. 예: 테스트 실행, 문서 빌드, 개발 환경 설정.
- `misc`: 위의 어느 범주에도 넣기 어려운 변경입니다.

풀 리퀘스트에는 이러한 구성 요소가 두 개 이상 있을 수 있습니다. 예를 들어 코드 변경이 기존 기능을 사용 중단하는 새 기능을 도입할 수 있으며, 이 경우 조각을 두 개 추가해야 합니다. 관련 코드 변경에 수반되는 문서 변경에 대해 별도의 문서 조각을 만들 필요는 없습니다.

### 풀 리퀘스트에 변경 이력 항목을 추가하는 예

파일 `CHANGES/6045.doc.1.rst`:

```rst
Added a ``:user:`` role to Sphinx config -- by :user:`webknjaz`.
```

파일 `CHANGES/8074.bugfix.rst`:

```rst
Fixed an unhandled exception in the Python HTTP parser on header
lines starting with a colon -- by :user:`pajod`.

Invalid request lines with anything but a dot between the HTTP
major and minor version are now rejected. Invalid header field
names containing question mark or slash are now rejected. Such
requests are incompatible with :rfc:`9110#section-5.6.2` and are
not known to be of any legitimate use.
```

파일 `CHANGES/4594.feature.rst`:

```rst
Added support for ``ETag`` to :py:class:`~aiohttp.web.FileResponse`
-- by :user:`greshilov`, :user:`serhiy-storchaka` and
:user:`asvetlov`.
```

팁

사용할 수 있는 모든 범주(`tool.towncrier.type`)는 `pyproject.toml`을 참고하세요.

## 풀 리퀘스트 만들기

모든 단계를 마쳤으면 *master*를 기준 브랜치로 하여 [GitHub](https://github.com/aio-libs/aiohttp) 풀 리퀘스트를 만드세요.

## 백포트

모든 풀 리퀘스트는 *master* git 브랜치를 대상으로 만듭니다.

풀 리퀘스트가 새 기능이 아니라 버그 수정이라면 유지 관리 브랜치로 *백포트*하는 것이 바람직합니다.

*aiohttp* 프로젝트 커미터가 유지 관리 중인 브랜치로 PR을 *백포트*해 달라고 요청할 수 있으며, 이 경우 커미터는 *needs backport to 3.1* 같은 github 레이블을 추가합니다.

***백포트*는 주 PR이 master에 병합된 *후에* 수행합니다.**
  다음 단계를 따라 주세요.

1. 체리픽할 *풀 리퀘스트의 커밋*을 찾습니다.

   *aiohttp*는 병합할 때 PR을 *스쿼시*하므로, github에서 PR 페이지를 열고 `asvetlov merged commit f7b8921 into master 9 days ago` 같은 메시지까지 아래로 스크롤하세요. `f7b8921`이 필요한 커밋 번호입니다.
2. [cherry_picker](https://github.com/python/core-workflow/tree/master/cherry_picker) 도구를 실행하여 백포트 PR을 만듭니다(이 도구는 `./requirements/dev.txt`를 통해 이미 설치되어 있습니다). 예: `cherry_picker f7b8921 3.1`.
3. 충돌이 있으면 해결하고 `cherry_picker --continue`로 체리픽을 계속합니다.

   `cherry_picker --abort`는 과정을 중단합니다.

   `cherry_picker --status`는 현재 체리픽 상태를 보여 줍니다(`git status`와 비슷합니다)
4. 모든 충돌이 해결되면 도구가 정보가 미리 채워진 새 풀 리퀘스트 페이지를 브라우저에서 엽니다. 백포트 풀 리퀘스트를 만들고 검토/병합을 기다리세요.
5. *aiohttp* *커미터*는 백포트를 병합한 뒤 *백포트 Git 레이블*을 제거해야 합니다.

## aiohttp 커미터가 되는 방법

기여하세요!

가장 쉬운 방법은 버그 트래커에 있는 이슈에 대한 풀 리퀘스트를 제공하는 것입니다. 하지만 라이브러리를 개선할 좋은 아이디어가 있다면 이슈와 풀 리퀘스트를 만들어 주세요.

커미터를 위한 규칙은 간단합니다.

1. 무단 커밋 금지! 모든 것은 PR을 거쳐야 합니다.
2. 검토에 참여하세요. 이는 유지 관리자 활동에서 매우 중요한 부분입니다.
3. 다른 사람이 만든 이슈를 맡으세요. 간단한 이슈라면 더욱 그렇습니다.
4. 테스트 스위트를 포괄적으로 유지하세요. 실제로는 커버리지를 높이는 것을 의미합니다. 97%도 나쁘지 않지만 언젠가는 100%를 달성하고 싶습니다. 물론 99%도 좋은 목표입니다.
5. 문서를 개선하는 데 주저하지 마세요. 문서는 매우 중요하며 프로젝트 성공의 열쇠입니다. 문서는 공개 API를 다루는 데 그치지 않고, 초보자가 프로젝트를 사용하기 시작하도록 돕고 명확하지 않은 함정도 밝혀 주어야 합니다.

긍정적인 답변을 받으면 aiohttp 커미터가 github에 후보 지명 제안을 담은 이슈를 만듭니다. 제안이 찬성표만 받고 강한 반대가 없으면 우리 팀의 새 구성원이 됩니다.
