<!-- 원문: https://docs.pytest.org/en/stable/contributing.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 기여하기

기여를 진심으로 환영하고 감사하게 생각합니다. 작은 도움 하나하나가 소중하니 주저하지 마세요!

## 기능 요청과 의견

pytest가 마음에 드시나요? 소셜 미디어나 블로그 글에서 알려 주세요!

여러분의 제안과 의견도 듣고 싶습니다. 자유롭게 [이슈로 제출](https://github.com/pytest-dev/pytest/issues)하고 다음을 지켜 주세요.

- 어떻게 동작해야 하는지 자세히 설명하세요.
- 범위를 가능한 한 좁게 유지하세요. 그러면 구현하기가 더 쉬워집니다.

## 버그 신고

pytest의 버그는 [이슈 트래커](https://github.com/pytest-dev/pytest/issues)에 신고하세요.

버그를 신고할 때는 다음을 포함해 주세요.

- 운영 체제 이름과 버전.
- 문제 해결에 도움이 될 만한 로컬 환경의 세부 정보. 특히 Python 인터프리터 버전, 설치된 라이브러리, pytest 버전.
- 버그를 재현하는 자세한 단계.

버그 자체를 고칠 수 없더라도, 지금은 실패하지만 통과해야 하는 실증 테스트(xfail)를 작성할 수 있다면 그것도 매우 유용한 커밋입니다.

## 버그 수정

[GitHub의 버그 이슈](https://github.com/pytest-dev/pytest/labels/type:%20bug)를 살펴보세요. 새 기여자에게 알맞은 [“good first issue” 이슈](https://github.com/pytest-dev/pytest/labels/good%20first%20issue)도 참고하세요.

특정 버그를 어떻게 고칠 수 있는지 알아보려면 [개발자와 이야기해 보세요](https://docs.pytest.org/en/stable/contact.html). 특정 이슈를 작업하겠다고 알리려면 해당 이슈에 그런 내용의 댓글을 남기세요.

좋아하는 플러그인의 이슈 트래커도 잊지 말고 확인하세요!

## 기능 구현

[GitHub의 개선 이슈](https://github.com/pytest-dev/pytest/labels/type:%20enhancement)를 살펴보세요.

특정 기능을 어떻게 구현할 수 있는지 알아보려면 [개발자와 이야기해 보세요](https://docs.pytest.org/en/stable/contact.html).

## 문서 작성

Pytest에는 언제나 더 많은 문서가 필요합니다. 정확히 무엇이 필요할까요?

- 보충 문서. 혹시 이해하기 어려운 부분을 발견하셨나요?
- 문서 번역. 현재는 영어만 있습니다.
- docstring. 아무리 많아도 지나치지 않습니다.
- 블로그 글, 기사 등 – 모두 매우 감사히 여깁니다.

로컬 사본 없이 GitHub 웹 인터페이스에서 문서 파일을 직접 편집할 수도 있습니다. 간단한 수정에 편리합니다.

참고

다음 명령으로 문서를 로컬에서 빌드하세요:

```bash
$ tox -e docs
```

빌드된 문서는 `doc/en/_build/html`에서 볼 수 있습니다. 여기서 ‘en’은 문서 언어를 가리킵니다.

Pytest에는 API 레퍼런스가 있으며, 대부분 문서화된 항목의 docstring에서 [자동으로 생성됩니다](https://www.sphinx-doc.org/en/master/usage/extensions/autodoc.html). Pytest는 [Sphinx docstring 형식](https://sphinx-rtd-tutorial.readthedocs.io/en/latest/docstrings.html)을 사용합니다. 예를 들면 다음과 같습니다:

```python
def my_function(arg: ArgType) -> Foo:
    """Do important stuff.

    More detailed info here, in separate paragraphs from the subject line.
    Use proper sentences -- start sentences with capital letters and end
    with periods.

    Can include annotated documentation:

    :param short_arg: An argument which determines stuff.
    :param long_arg:
        A long explanation which spans multiple lines, overflows
        like this.
    :returns: The result.
    :raises ValueError:
        Detailed information when this can happen.

    .. versionadded:: 6.0

    Including types into the annotations above is not necessary when
    type-hinting is being used (as in this example).
    """
```

## pytest-dev에 플러그인 제출하기

pytest 코어, 지원 코드, 일부 플러그인의 개발은 `pytest-dev` 조직 아래의 저장소에서 이루어집니다.

- [pytest-dev on GitHub](https://github.com/pytest-dev)

pytest-dev Contributors 팀의 모든 구성원은 포함된 모든 저장소에 쓰기 권한이 있습니다. Pytest 코어와 플러그인은 일반적으로 해당 저장소에 [풀 리퀘스트](#pull-requests)를 보내는 방식으로 개발합니다.

`pytest-dev` 조직의 목표는 다음과 같습니다.

- 인기 있는 pytest 플러그인을 위한 중심 장소 제공
- 유지보수 책임의 일부 분담(유지보수 담당자가 더 이상 플러그인을 유지보수하고 싶지 않은 경우)

플러그인을 제출하려면 [pytest-dev GitHub Discussions](https://github.com/pytest-dev/pytest/discussions)에 기존 pytest 플러그인 저장소를 가리키는 새 주제를 올리면 됩니다. 저장소에는 다음이 있어야 합니다.

- `pytest-` 접두사가 붙은 이름, 버전 번호, 작성자, 짧은 설명과 긴 설명이 담긴 패키징 메타데이터와 함께 PyPI에 등록되어 있을 것.
- [tox](https://tox.readthedocs.io)로 테스트를 실행하기 위한 [tox 설정](https://tox.readthedocs.io/en/latest/config.html#configuration-discovery).
- 플러그인 사용 방법과 실행되는 플랫폼을 설명하는 `README`.
- 라이선스 정보를 담은 `LICENSE` 파일과, 그와 일치하는 패키징 메타데이터의 정보.
- 버그 신고와 개선 요청을 위한 이슈 트래커.
- a [changelog](https://keepachangelog.com/).

강하게 반대하는 기여자가 없고 두 명이 동의하면 저장소를 `pytest-dev` 조직으로 이전할 수 있습니다.

저장소 이전은 보통 다음과 같이 진행됩니다(`joedoe/pytest-xyz`라는 저장소를 예로 듭니다).

- `joedoe`가 저장소 소유권을 `pytest-dev` 관리자 `calvin`에게 이전합니다.
- `calvin`이 `pytest-xyz-admin`과 `pytest-xyz-developers` 팀을 만들고 `joedoe`를 두 팀에 **maintainer**로 초대합니다.
- `calvin`이 저장소를 `pytest-dev`로 이전하고 팀 접근 권한을 설정합니다.

  - `pytest-xyz-admin`은 **admin** 권한;
  - `pytest-xyz-developers`는 **write** 권한;

`pytest-dev/Contributors` 팀은 모든 프로젝트에 쓰기 권한이 있으며, 모든 프로젝트 관리자가 이 팀에 속해 있습니다. 각 플러그인에는 PyPI에 릴리스할 권한이 있는 사람을 최소 세 명 두는 것이 좋습니다.

저장소 소유자는 `pytest-dev` 관리자가 여러분의 저장소를 릴리스하거나 어떤 식으로든 소유권을 가져가는 일이 없으니 안심하셔도 됩니다. 단, 몇 달 동안 연락을 시도해도 응답이 없는 드문 경우는 예외입니다. 앞서 밝혔듯이 목적은 유지보수를 분담하고 “플러그인 방치”를 막는 것입니다.

## AI/LLM 지원 기여 정책

작업 과정에서 AI/LLM 도구를 사용하는 개발자를 포함해 모든 개발자의 기여를 환영합니다. 이런 도구가 배우고 탐구하고 더 나은 결과물을 만드는 데 도움이 된다면 사용하기를 진심으로 권장합니다. 다만 리뷰어의 시간과 노력을 보호하기 위한 요구 사항이 있습니다.

**우리도 이 도구들을 사용합니다.** 여러 pytest 코어 유지보수 담당자가 Anthropic의 오픈 소스 지원(Claude Max의 Opus 포함)을 이용하고 있습니다. 우리는 매일 AI를 사용하고 가치 있게 여깁니다. 바로 그렇기 때문에 이 정책은 도구가 아니라 *사람의 노력*에 관한 것입니다. 기준은 우리 스스로에게 적용하는 것과 같습니다. 자신이 내놓는 것을 이해하고 책임지세요.

**진짜 노력에는 진짜 투자로 답합니다.** 변경 사항에 진심으로 공을 들였고 그에 대해 이야기할 수 있다면, 거칠거나 불완전하더라도, AI의 도움을 받았든 아니든 기꺼이 리뷰하고 의견을 드리고 개선을 돕겠습니다. 우리가 바라는 것은 완벽함이 아니라 참여입니다. 기준선은 사람의 노력과 책임이지, 거기에 이르는 데 사용한 도구가 결코 아닙니다.

**자신의 기여에 책임을 져야 합니다.** 코드가 어떻게 만들어졌든, 풀 리퀘스트를 제출하는 사람은 변경 사항을 이해하고 리뷰 의견에 답할 수 있어야 합니다. 리뷰어가 질문하거나 변경을 요청할 때는 프롬프트를 되풀이하는 자동화된 루프가 아니라 실질적으로 논의할 수 있는 사람과 소통하기를 기대합니다.

**순전히 에이전트가 만든 기여는 받지 않습니다.** 의미 있는 사람의 검토, 이해, 감독 없이 전적으로 AI 에이전트가 생성한 풀 리퀘스트는 닫습니다. 모든 기여는 사람이 변경 사항을 검토하고 이해했으며 책임진다는 것을 보여 주어야 합니다. 제출하면 그것은 여러분의 것입니다.

**방치된 자동화는 공유 자원에 대한 공격입니다.** 사람의 노력이 거의 또는 전혀 보이지 않는 기여, 즉 감독하지 않은 에이전트의 출력, 대량으로 생성한 변경, 작성자가 설명하지 못하는 PR은 협업이 아닙니다. 이는 자원봉사 팀에 대한 서비스 거부입니다. 진심으로 배우고 만들려는 사람들에게 돌아가야 할 한정된 리뷰 역량을 써 버리기 때문입니다. 이는 pytest만의 문제가 아닙니다. *어떤* 오픈 소스 프로젝트든 방치된 AI 출력을 쏟아붓는 것은 우리 모두가 의존하는 공유 자원에 대한 적대 행위입니다.

**우리는 패턴을 알아보며, 가차 없이 차단합니다.** 매일 이 도구들을 다뤄 왔기에 방치된 에이전트 출력(“clanker”)의 뚜렷한 특징을 알고 있습니다. 판에 박힌 커밋 문구, 자신 있게 틀린 diff, 단순한 “왜”에 답하지 못하는 모습, 작성자가 한 번도 참여한 적 없는 이슈에 툭 던지고 가는 PR 등입니다. 솔직히 말하면, 지난 몇 달간 고통스러울 만큼 품질이 낮은 봇 기여가 이어지면서 우리는 민감해졌고, 그런 패턴이 나타나면 더 이상 봇을 달래는 데 리뷰 시간을 쓰지 않습니다. 닫고 가차 없이 차단합니다. 여러분이 실제 사람인데 우연히 오탐에 걸렸다면 그냥 우리에게 말을 걸어 주세요. 자신의 변경을 이해하는 사람은 언제나 환영이며, 우리는 스크립트보다 여러분과 이야기하는 편이 훨씬 좋습니다.

**저작자 표시로 AI 도구를 밝혀 주세요.** AI 에이전트가 코드나 커밋을 만드는 데 도움을 주었다면, 이를 밝히기 위해 커밋 메시지에 `Co-authored-by` 트레일러를 추가하는 것을 고려해 주세요. 필수는 아니지만 리뷰어가 기대 수준을 정하는 데 도움이 되며, 그렇게 해 주시면 감사하겠습니다.

### 배경

OpenClaw 같은 감독 없는 에이전트 도구가 등장하면서, 에이전트가 품질 낮은 풀 리퀘스트를 대량으로 만드는 저품질 기여가 늘었습니다. 이런 기여는 새 도구를 접하고 배우려는 초보자의 것과 비슷해 보일 때가 많지만, 실제로는 대개 감독 없는 에이전트 도구가 의미 있는 사람의 검토 없이 변경을 생성하는 것입니다.

사람 기여자가 배우는 중이라면 기꺼이 시간을 들여 돕고, 의견을 주고, 올바른 방향으로 안내합니다. 완전히 에이전트에 맡긴 감독 없는 도구의 경우, 같은 리뷰 노력이 누구의 학습이나 성장에도 도움이 되지 않습니다. 오히려 유지보수 담당자의 한정된 시간을 프로젝트 개선과 적극적으로 참여하는 기여자 지원에서 빼앗아 갑니다.

비대칭 문제도 있습니다. 누군가가 그에 상응하는 시간이나 노력을 투자하지 않고 우리가 무엇을 리뷰할지 우선순위를 정하는 것입니다. 기여자가 직접 이슈를 작업하면 실제 시간을 투자하는 것이며, 그만큼 프로젝트가 무엇에 집중할지에 대한 영향력을 얻는 셈입니다. 감독 없는 에이전트 기여는 보내는 쪽의 비용이 거의 없는 상태로 그 우선순위를 정하려 하면서 부담은 모두 유지보수 담당자에게 넘깁니다.

완전히 에이전트에 맡긴 기여는 이 도구들이 의도한 이점을 거꾸로 뒤집습니다. 시간을 절약하는 대신, 피할 수 있었던 리뷰와 분류 작업을 만들어 냅니다. 의견을 신중히 반영하며 개선해 나가는 책임 있는 사람 작성자는 없고, 프롬프트로 움직이는 자동화된 출력만 있습니다.

코딩 에이전트를 직접 사용해 본 경험을 통해, 사람이 신중하게 지시하고 감독하고 확인해야 한다는 것을 알고 있습니다. 최신 모델도 프레임워크나 도구 수준에서 작업할 때는 심각한 실수를 할 수 있으며, 그런 실수는 미묘하고 진단하는 데 시간이 많이 걸릴 수 있습니다.

오픈 소스 프로젝트에 이런 도구를 감독 없이 실행하면 유지보수 담당자와 다른 기여자에게 동의 없이 이 비용을 떠넘기게 됩니다. 이 정책의 목표는 기대 사항을 분명히 하고, 리뷰어의 시간을 보호하며, 기여가 협력적이고 서로 존중하며 지속 가능한 상태로 유지되도록 하는 것입니다.

## 풀 리퀘스트 준비하기

### 짧은 버전

1. 저장소를 포크합니다.
2. 필요하면 upstream에서 태그를 가져옵니다(main만 복제했다면 `git fetch --tags https://github.com/pytest-dev/pytest`).
3. 스타일 가이드와 코드 검사를 따르도록 [pre-commit](https://pre-commit.com)을 활성화하고 설치합니다.
4. 이름은 [PEP-8](https://www.python.org/dev/peps/pep-0008/)을 따릅니다.
5. 테스트는 `tox`로 실행합니다:

   ```python
   tox -e linting,py313
   ```

   보통 위의 테스트 환경이면 로컬에서 대부분의 경우를 다루기에 충분합니다.
6. `changelog` 항목을 작성합니다: `changelog/2574.bugfix.rst`. 이슈 ID 번호를 사용하고, 이슈 유형으로 `feature`, `improvement`, `bugfix`, `doc`, `deprecation`, `breaking`, `vendor`, `packaging`, `contrib`, `misc` 중 하나를 사용합니다.
7. 사소한 변경이나 문서 수정(예: 오타 수정이나 작은 섹션의 문구 변경)이 아니라면 `AUTHORS` 파일에 알파벳 순서로 자신을 추가해 주세요.

### 긴 버전

“풀 리퀘스트”란 무엇일까요? 여러분이 리뷰받고 병합하려는 변경 사항을 프로젝트의 핵심 개발자에게 알리는 것입니다. 풀 리퀘스트는 [GitHub 서버](https://github.com/pytest-dev/pytest/pulls)에 저장됩니다. 풀 리퀘스트를 보내면 수정할 만한 부분을 논의할 수 있고 나중에 커밋을 더 추가할 수도 있습니다. 풀 리퀘스트의 동작 방식에 관한 훌륭한 튜토리얼이 [GitHub 도움말 센터](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)에 있습니다.

다음은 pytest에 특화된 내용을 담은 간단한 개요입니다.

1. [pytest GitHub 저장소](https://github.com/pytest-dev/pytest)를 포크합니다. 포크는 여러분의 사용자 아래에 위치하므로 포크 저장소 이름으로 `pytest`를 사용해도 됩니다.
2. [git](https://git-scm.com/)을 사용해 포크를 로컬에 복제하고 브랜치를 만듭니다:

   ```python
   $ git clone git@github.com:YOUR_GITHUB_USERNAME/pytest.git
   $ cd pytest
   $ git fetch --tags https://github.com/pytest-dev/pytest
   # now, create your own branch off "main":

       $ git checkout -b your-bugfix-branch-name main
   ```

   버전 번호가 “major.minor.micro” 형식이므로, 버그 수정은 보통 마이크로 릴리스로, 기능은 마이너 릴리스로, 호환되지 않는 변경은 메이저 릴리스로 배포됩니다.

   로컬에서 테스트하려면 태그가 필요하므로 메인 저장소의 태그를 가지고 있는지 확인하세요. 없는 것 같다면 메인 저장소를 upstream으로 설정하고 태그를 가져오세요:

   ```python
   $ git remote add upstream https://github.com/pytest-dev/pytest
   $ git fetch upstream --tags
   ```

   Git에 도움이 필요하면 다음 빠른 시작 가이드를 따르세요: <https://git.wiki.kernel.org/index.php/QuickStart>
3. pytest 저장소에 [pre-commit](https://pre-commit.com)과 그 훅을 설치합니다:

   ```python
   $ pip install --user pre-commit
   $ pre-commit install
   ```

   그다음부터는 커밋할 때마다 `pre-commit`이 실행됩니다.

   <https://pre-commit.com/> 은 코드 스타일과 코드 서식을 일관되게 유지하기 위해 여러 언어의 pre-commit 훅을 관리하고 유지하는 프레임워크입니다.
4. tox 설치

   Tox는 모든 테스트를 실행하는 데 사용되며, 테스트를 실행할 virtualenv를 자동으로 준비합니다. (암묵적으로 <https://virtualenv.pypa.io/en/latest/> 를 사용합니다):

   ```python
   $ pip install tox
   ```
5. 모든 테스트 실행

   시스템에 지원되는 Python 버전이 있어야 합니다. 이제 다음 명령만 실행하면 테스트를 실행할 수 있습니다:

   ```python
   $ tox -e linting,py
   ```

   이 명령은 기본 Python 버전에 대해 “tox” 도구로 테스트를 실행하고 “lint” 코딩 스타일 검사도 수행합니다.
6. 이제 로컬 작업 사본을 편집하고 필요에 따라 테스트를 다시 실행할 수 있습니다. 이름은 [PEP-8](https://www.python.org/dev/peps/pep-0008/)을 따라 주세요.

   `tox`에 다양한 옵션을 전달할 수 있습니다. 예를 들어 Python 3.13에서 테스트를 실행하고 pytest에 옵션을 전달하려면(예: 실패 시 pdb 진입) 다음과 같이 합니다:

   ```python
   $ tox -e py313 -- --pdb
   ```

   또는 Python 3.12에서 특정 테스트 모듈의 테스트만 실행하려면 다음과 같이 합니다:

   ```python
   $ tox -e py312 -- testing/test_config.py
   ```

   커밋할 때 필요하면 `pre-commit`이 파일의 서식을 다시 지정합니다.
7. `tox` 대신 테스트를 직접 실행하고 싶다면, 가상 환경을 만들고 `dev` [**PEP 735**](https://peps.python.org/pep-0735/) 의존성 그룹과 함께 프로젝트를 설치하는 것을 권합니다(`pip` 25.1 이상 필요):

   ```python
   $ python3 -m venv .venv
   $ source .venv/bin/activate  # Linux
   $ .venv/Scripts/activate.bat  # Windows
   $ pip install -e . --group dev
   ```

   또는 `uv`를 사용하면 다음과 같습니다:

   ```python
   $ uv sync --group dev
   ```

   그런 다음 평소처럼 파일을 편집하고 pytest를 실행할 수 있습니다:

   ```python
   $ pytest testing/test_config.py
   ```
8. `changelog`에 새 변경 이력 항목을 만듭니다. 파일 이름은 `<issueid>.<type>.rst`로 지정하며, *issueid*는 변경과 관련된 이슈 번호이고 *type*은 `feature`, `improvement`, `bugfix`, `doc`, `deprecation`, `breaking`, `vendor`, `packaging`, `contrib`, `misc` 중 하나입니다. 변경이 문서화된 pytest 동작에 영향을 주지 않으면 변경 이력 항목 작성을 생략해도 됩니다.
9. `AUTHORS` 파일에 아직 이름이 없다면 알파벳 순서로 자신을 추가합니다.
10. 테스트가 통과하고 변경 사항이 만족스러우면 커밋하고 푸시합니다:

    ```python
    $ git commit -a -m "<commit message>"
    $ git push -u
    ```
11. 마지막으로 다음 데이터를 사용해 GitHub 웹사이트에서 풀 리퀘스트를 제출합니다:

    ```python
    head-fork: YOUR_GITHUB_USERNAME/pytest
    compare: your-branch-name

    base-fork: pytest-dev/pytest
    base: main
    ```

### 테스트 작성

플러그인이나 pytest 자체의 테스트는 흔히 [pytester 픽스처](https://docs.pytest.org/en/stable/reference/reference.html#pytester)를 사용해 “블랙박스” 테스트로 작성합니다.

예를 들어 간단한 테스트가 통과하는지 확인하려면 다음과 같이 작성할 수 있습니다:

```python
def test_true_assertion(pytester):
    pytester.makepyfile(
        """
        def test_foo():
            assert True
    """
    )
    result = pytester.runpytest()
    result.assert_outcomes(failed=0, passed=1)
```

또는 *glob과 비슷한* 표현식을 사용해 터미널의 실제 출력을 기준으로 검사할 수도 있습니다:

```python
def test_true_assertion(pytester):
    pytester.makepyfile(
        """
        def test_foo():
            assert False
    """
    )
    result = pytester.runpytest()
    result.stdout.fnmatch_lines(["*assert False*", "*1 failed*"])
```

새 테스트를 작성할 파일을 고를 때는 기존 파일을 살펴보고 잘 맞는 파일이 있는지 확인하세요. 예를 들어 `--lf` 옵션의 버그에 대한 회귀 테스트는 `test_cacheprovider.py`에 넣어야 합니다. 이 옵션이 `cacheprovider.py`에 구현되어 있기 때문입니다. 확신이 서지 않으면 가장 적절해 보이는 곳에 작성해 PR을 여세요. 코드를 보며 함께 논의할 수 있습니다.

## 개발 팀 합류

커밋 권한은 기여자가 프로젝트에 대한 성숙한 감각, 즉 프로젝트의 범위와 관례, 그리고 변경이 프로젝트에 의존하는 사람들에게 치르게 하는 비용에 대한 이해를 보여 주었을 때 개발 팀이 건네는 초대입니다. 우리는 풀 리퀘스트 하나가 아니라 기여, 리뷰, 토론 전반에서 이를 살펴보므로, 요청에 맞춰 통과해야 할 관문 같은 것은 없습니다. 아직 연락을 드리지 않았더라도 그것은 여러분의 작업에 대한 평가가 아닙니다. 때로는 아무도 제안할 생각을 하지 못했을 뿐입니다.

초대를 받아도 기여 방식은 바뀌지 않습니다. 모두가 같은 풀 리퀘스트와 리뷰 과정을 거치며, 이미 승인된 경우가 아니면 아무도 자신의 풀 리퀘스트를 병합하지 않습니다. 다만 다른 기여자의 풀 리퀘스트를 리뷰한 뒤 병합할 수 있으므로 개발 과정에 더 온전히 참여할 수 있습니다.

## 병합/스쿼시 지침

PR이 승인되어 `main` 브랜치에 통합할 준비가 되면, 커밋을 그대로 *병합(merge)*하거나 모든 커밋을 하나의 커밋으로 *스쿼시(squash)*할 수 있습니다.

다음은 단일 PR의 커밋 이력 예시를 바탕으로 한 진행 지침입니다.

1. 잡다한 커밋:

   - `Implement X`
   - `Fix test_a`
   - `Add myself to AUTHORS`
   - `fixup! Fix test_a`
   - `Update tests/test_integration.py`
   - `Merge origin/main into PR branch`
   - `Update tests/test_integration.py`

   이 경우 **Squash** 병합 전략을 사용하는 것이 좋습니다. 커밋 이력이 조금 지저분하므로(비하하는 뜻이 아니라, 나중에 결국 스쿼시될 것을 알기에 그냥 변경 사항을 커밋하는 경우가 많습니다) 모두 하나의 커밋으로 스쿼시하는 것이 가장 좋습니다. 커밋 메시지를 정리해 유용한 세부 정보가 들어 있도록 해야 합니다.
2. 같은 주제와 관련된 개별 커밋:

   - `Implement X`
   - `Add myself to AUTHORS`
   - `Update CHANGELOG for X`

   이 경우 **Squash** 병합 전략을 사용하는 것이 좋습니다. 커밋 이력이 위 예시처럼 “지저분”하지는 않지만, 개별 커밋이 전체적으로 큰 가치를 주지 않습니다. 몇 달이나 몇 년 뒤에 변경 사항을 볼 때는 특히 그렇습니다.
3. 각자 고유한 주제(리팩터링, 이름 변경 등)가 있지만 더 큰 주제나 목적을 공유하는 개별 커밋.

   - `Refactor class X in preparation for feature Y`
   - `Remove unused method`
   - `Implement feature Y`

   이 경우 **Merge** 전략을 사용하는 것이 좋습니다. 전체적으로 공통 주제에 기여하더라도 각 커밋은 그 자체로 가치가 있습니다. 나중에 이력을 볼 때, 사용하지 않는 메서드의 제거가 추가 정보(애초에 왜 사용되지 않게 되었는지 등)와 함께 별도의 커밋으로 남아 있으면 유용합니다.
4. 각자 고유한 주제가 있지만, 코드베이스 개선(더 현대적인 기법 사용, 타입 개선, 불필요한 것 제거 등) 외에는 더 큰 주제나 목적이 없는 개별 커밋.

   - `Improve internal names in X`
   - `Add type annotations to Y`
   - `Remove unnecessary dict access`
   - `Remove unreachable code due to EOL Python`

   이 경우 **Merge** 전략을 사용하는 것이 좋습니다. 각 커밋은 그 자체로 가치가 있으며, 각 커밋의 정보는 장기적으로 가치가 있습니다.

앞서 언급했듯이 이는 전반적인 지침이지 절대적인 규칙이 아닙니다. 이 주제는 [#12633](https://github.com/pytest-dev/pytest/discussions/12633)에서 논의되었습니다.

*백포트 PR*(`backport` 레이블로 자동 생성된 것 등)은 항상 **스쿼시**해야 합니다. 그래야 원래 PR의 작성자가 보존됩니다.

## 다음 패치 릴리스를 위한 버그 수정 백포트

Pytest는 몇 주나 몇 달마다 기능 릴리스를 냅니다. 그 사이에는 이전 기능 릴리스에 대해 버그 수정만 담은 패치 릴리스를 냅니다. 버그 수정은 대개 회귀를 고치는 것이지만, 다음 기능 릴리스 전에 사용자에게 전달되어야 하는 변경이라면 무엇이든 될 수 있습니다.

예를 들어 최신 릴리스가 1.2.3이었고 1.2.4에 버그 수정을 포함하고 싶다고 해 보겠습니다(실제 최신 릴리스는 <https://github.com/pytest-dev/pytest/releases> 에서 확인하세요). 절차는 다음과 같습니다.

1. 먼저 위에서 설명한 것처럼 일반 풀 리퀘스트로 `main` 브랜치에서 버그가 수정되었는지 확인하세요. 버그 수정이 더 이상 `main`에 해당하지 않는 경우는 예외입니다.

자동 방법:

백포트하려는 PR에 `backport 1.2.x` 레이블을 추가합니다. 그러면 `1.2.x` 브랜치에 대한 백포트 PR이 만들어집니다.

수동 방법:

1. `git checkout origin/1.2.x -b backport-XXXX` # 여기에 메인 PR 번호를 사용합니다
2. PR의 *merged* 메시지에서 병합 커밋을 찾습니다. 예:

   > nicoddemus merged commit 0f8b462 into pytest-dev:main
3. `git cherry-pick -x -m1 REVISION` # 위에서 찾은 리비전(`0f8b462`)을 사용합니다.
4. `1.2.x`를 대상으로 PR을 엽니다.

   - 메시지 앞에 `[1.2.x]`를 붙입니다.
   - PR 본문을 삭제합니다. 보통 중복된 커밋 메시지가 들어 있습니다.

### 누가 백포트를 하나요

위에서 언급했듯이 버그는 먼저 `main`에서 고쳐야 합니다(버그가 이전 릴리스에서만 발생하는 드문 경우는 제외). 그렇다면 위에서 설명한 백포트 절차는 누가 해야 할까요?

1. 핵심 개발자가 버그를 고쳤다면 백포트는 주로 그 핵심 개발자의 책임입니다.
2. 하지만 다른 유지보수 담당자가 병합하는 경우가 많으며, 이 경우 시간이 있다면 그 담당자가 백포트 절차를 해 주면 좋습니다.
3. 유지보수 담당자가 아닌 사람이 제출한 버그의 경우, 핵심 개발자가 백포트를 하게 되며 보통은 `main`에서 PR을 병합한 사람이 합니다.
4. 유지보수 담당자가 아닌 사람이 `main`에서는 수정되었지만 백포트되지 않은 버그를 발견했다면(유지보수 담당자가 *needs backport*나 *backport x.x.x* 레이블을 붙이는 것을 잊었거나 그냥 놓친 경우), 백포트 PR을 여는 것도 환영합니다. 절차는 간단하며 프로젝트 유지보수에 정말 도움이 됩니다.

위의 내용은 모두 규칙이 아니라 백포트에 대해 기대할 만한 바를 담은 지침이나 제안일 뿐입니다.

백포트는 (**merge**가 아니라) **스쿼시**해야 합니다. 그래야 원래 PR의 작성자가 올바르게 보존됩니다.

## 오래된 이슈/PR 처리하기

오래된(stale) 이슈/PR이란 pytest 기여자가 질문하거나 변경을 요청했지만 꽤 오랜 시간이 지나도록 작성자가 답변하거나 구현하지 못한 것, 또는 사람들이 흥미를 잃은 듯해 토론이 그냥 끊긴 것을 말합니다.

사람들이 질문에 답하지 않거나 요청받은 변경을 구현하지 않는 이유는 많습니다. 바빠지거나, 흥미를 잃거나, 그냥 잊어버릴 수도 있습니다. 사실 오픈 소스 소프트웨어에서는 매우 흔한 일입니다.

pytest 팀은 모든 이슈와 풀 리퀘스트에 진심으로 감사하지만, 매일 많은 이슈와 풀 리퀘스트가 제출되는 규모가 큰 프로젝트이다 보니 오래된 이슈와 PR을 정기적으로 닫아 수를 줄이려고 합니다. 이런 식으로 이슈/풀 리퀘스트가 닫히더라도 그것이 다루는 주제를 무시한다는 뜻이 결코 아니며, 대기열을 정리하고 유지보수 담당자의 작업을 감당할 만하게 만들기 위한 방법일 뿐입니다. 제출자는 나중에 필요하다고 생각되면 언제든지 이슈/풀 리퀘스트를 다시 열 수 있습니다.

### 닫는 시점

다음은 활동이 없는 이슈/PR을 언제 닫을지 결정할 때 유지보수 담당자가 사용하는 일반적인 규칙입니다.

- `question` 또는 `needs information` 레이블이 붙은 이슈: 14일 동안 활동이 없으면 닫습니다.
- `proposal` 레이블이 붙은 이슈: 6개월 동안 활동이 없으면 닫습니다.
- 풀 리퀘스트: 한 달이 지나면 작성자에게 알림을 보내거나, 연결된 이슈를 갱신하거나, 닫는 것을 고려합니다. 거의 완성된 풀 리퀘스트라면 팀이 마무리해 병합하는 것을 고려해야 합니다.

위의 내용은 **엄격한 규칙이 아니라** **지침**일 뿐이며, 사안별로 재검토할 수 있고 실제로 자주 그렇게 합니다!

### 풀 리퀘스트 닫기

풀 리퀘스트를 닫을 때는 제출한 사람이 보여 준 시간, 노력, 관심을 인정해야 합니다. 앞서 언급했듯이 팀의 의도는 멈춰 있는 풀 리퀘스트를 완전히 무시하려는 것이 아니라 단지 대기열을 정리하려는 것이므로, 오래된 풀 리퀘스트를 닫을 때는 아래와 같은 메시지를 남기는 것이 바람직합니다.

> 안녕하세요, <contributor>님.
>
> 먼저 이 작업에 시간과 노력을 들여 주셔서 감사합니다. pytest 팀은 이를 매우 소중하게 생각합니다.
>
> 다만 이 PR을 갱신하신 지 꽤 시간이 지난 것을 확인했습니다. pytest는 매일 많은 이슈와 PR이 열리는 활동이 많은 프로젝트라서, 유지보수 담당자가 어떤 PR이 병합할 준비가 되었는지, 리뷰할 준비가 되었는지, 더 많은 관심이 필요한지 추적하기가 어렵습니다.
>
> 이러한 이유로 지금은 PR을 닫는 것이 가장 좋다고 생각합니다. 하지만 대기열을 정리하려는 의도일 뿐이며, 변경 사항을 거부하는 것은 결코 아닙니다. 다시 작업할 준비가 되면 이 PR을 다시 여시기를 권합니다(버튼만 한 번 클릭하면 됩니다).
>
> 이 작업에 시간을 내 주셔서 다시 한번 감사드리며, 나중에 다시 돌아와 주시기를 바랍니다!
>
> <인사말>

## 이슈 닫기

이슈를 해결하기 위한 풀 리퀘스트를 제출할 때는 PR 설명이나 커밋에 `closes #XYZW` 같은 텍스트를 추가하세요(`XYZW`는 이슈 번호). 자세한 내용은 [GitHub 문서](https://help.github.com/en/github/managing-your-work-on-github/linking-a-pull-request-to-an-issue#linking-a-pull-request-to-an-issue-using-a-keyword)를 참고하세요.

이슈가 사용자 실수(예: 기능에 대한 오해) 때문이라면, 제기된 이슈가 실제로는 문제가 아닌 이유를 사용자에게 정중하게 설명하고 추가 질문이 없으면 이슈를 닫아 달라고 요청하세요. 원래 요청자가 응답하지 않으면 위의 [오래된 이슈/PR 처리하기](#handling-stale-issues-prs) 섹션에서 설명한 대로 이슈를 처리합니다.
