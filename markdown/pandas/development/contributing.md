<!-- 원문: https://pandas.pydata.org/docs/development/contributing.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas에 기여하기

목차:

- [자동화된 기여 정책](#automated-contributions-policy)
- [버그 신고와 개선 요청](#bug-reports-and-enhancement-requests)
- [기여할 이슈 찾기](#finding-an-issue-to-contribute-to)
- [이슈 할당과 풀 리퀘스트 생명 주기](#issue-assignment-and-the-pull-request-lifecycle)

  - [이슈 맡기](#claiming-an-issue)
  - [풀 리퀘스트 열기](#opening-a-pull-request)
  - [리뷰와 정체 상태](#review-and-staleness)
  - [활동이 없는 할당](#inactive-assignments)
- [풀 리퀘스트 제출하기](#submitting-a-pull-request)

  - [버전 관리, Git, GitHub](#version-control-git-and-github)
  - [Git 시작하기](#getting-started-with-git)
  - [pandas의 포크 만들기](#create-a-fork-of-pandas)
  - [기능 브랜치 만들기](#creating-a-feature-branch)
  - [코드 변경하기](#making-code-changes)
  - [변경 사항 푸시하기](#pushing-your-changes)
  - [풀 리퀘스트 만들기](#making-a-pull-request)
  - [풀 리퀘스트 갱신하기](#updating-your-pull-request)
  - [개발 환경 갱신하기](#updating-the-development-environment)
- [성공적인 풀 리퀘스트를 위한 팁](#tips-for-a-successful-pull-request)

모든 기여, 버그 신고, 버그 수정, 문서 개선, 기능 개선, 아이디어를 환영합니다. 기여자는 pandas에 참여할 때 모든 기여 지침을 따라 주시기를 부탁드립니다.

## [자동화된 기여 정책](#id1)

기여자는 **책임 있게** 사용하는 한 pandas에 기여할 때 AI 코딩 어시스턴트 같은 자동화 도구를 사용할 수 있습니다. 기여에 이런 도구를 사용할 때는 반드시 다음 지침을 모두 지켜야 합니다.

- 기여에 자동화 도구를 사용했음을 밝히고, 어떤 도구인지 구체적으로 적어야 합니다.
- 자동화 도구의 결과를 전부 검토하고 수정해야 합니다.
- 기여가 pandas의 문서화된 기여 규칙을 모두 온전히 지키도록 해야 합니다.
- 커뮤니티와 소통할 때 AI가 자신을 대신해 말하게 해서는 안 됩니다.

유용한 공개 문구에는 도구 이름, 실행한 모델과 버전, 추론 강도(reasoning-effort)나 사고(thinking) 설정이 있으면 그 설정까지 적혀 있어서, 리뷰어가 얼마나 꼼꼼히 살펴야 하는지 알 수 있습니다. `claude opus 4.8 (xhigh)`는 무언가를 알려 주지만 `claude`는 그렇지 않습니다. 모든 도구가 강도 설정을 노출하지는 않으므로 해당하는 것만 적으세요. 도구나 모델을 둘 이상 사용했다면 기여의 어느 부분을 각각 담당했는지 적으세요.

기여의 코드, 테스트, 문서를 작성하는 데 이런 도구의 도움을 받는 것은 괜찮습니다. 논의는 다릅니다. 이슈, 풀 리퀘스트, 리뷰 댓글에서 AI가 자신을 대신해 말하게 하지 마세요. AI가 쓴 답변을 복사해 붙여 넣는 것은 리뷰어와 소통하는 것으로 치지 않으며, 사람과 사람의 소통은 프로젝트가 번창하는 데 꼭 필요합니다.

번역과 문법 교정은 위 규칙의 명시적인 예외입니다. 영어가 모국어가 아니라면 하고 싶은 말을 표현하는 데 이런 도구의 도움을 받아도 좋습니다. 저희가 부탁하는 것은 생각이 본인의 것이어야 한다는 점이지, 영어를 도움 없이 써야 한다는 것이 아닙니다. 공개 의무는 그대로 적용되므로 도구를 사용했다고 밝히세요.

트레이스백이나 제안된 diff처럼 AI 도구의 출력을 증거로 인용해야 한다면, `>`로 인용하거나 백틱 세 개의 코드 펜스로 감싸 분명히 표시해서 어느 부분이 본인의 말인지 읽는 사람이 구별할 수 있게 하세요.

이 정책은 제출한 이슈와 풀 리퀘스트를 포함해 pandas에 대한 모든 기여에 적용됩니다. 메인테이너는 자동화 도구가 사용되었는지 판단하고 위 지침을 모두 따르지 않은 기여를 거부할 권리를 가집니다. 또한 이 지침을 2회 이상 어긴 사용자가 pandas에 기여하지 못하도록 차단할 수 있습니다.

## [버그 신고와 개선 요청](#id2)

버그 신고와 개선 요청은 pandas를 더 안정적으로 만드는 데 중요한 부분이며 Github 이슈로 관리합니다. 문제를 신고하거나 요청할 때는 다른 사람과 핵심 개발 팀이 이슈의 범위를 온전히 이해할 수 있도록 [알맞은 분류를 선택하고 이슈 양식을 빠짐없이 채워](https://github.com/pandas-dev/pandas/issues/new/choose) 주세요.

그러면 이슈가 pandas 커뮤니티에 표시되고 다른 사람이 의견과 아이디어를 낼 수 있게 됩니다.

## [기여할 이슈 찾기](#id3)

pandas나 오픈 소스 개발이 처음이라면 [GitHub “issues” 탭](https://github.com/pandas-dev/pandas/issues)에서 관심이 가고 작업할 수 있는 이슈를 찾아보기를 권장합니다. 작업할 수 있는 이슈는 다음과 같습니다.

- `Needs Triage`, `Needs Discussion`, `Needs Info`, `Closing Candidate` 레이블이 없는 이슈. 이 레이블이 붙은 이슈는 진행하기 전에 메인테이너의 설명이나 확인이 필요합니다.
- 아직 다른 기여자에게 할당되지 않은 이슈.

관심이 가고 작업할 수 있는 이슈를 찾았으면 그 이슈에 `/take`라고 댓글을 달아 맡으세요. 그러면 이슈가 자신에게 할당됩니다. 이슈를 맡고 놓는 규칙과, 풀 리퀘스트를 연 뒤 진행되는 방식의 전체 내용은 [이슈 할당과 풀 리퀘스트 생명 주기](#contributing-issue-assignment)를 참고하세요.

자신에게 잘 맞는 이슈를 고르는 조언은 Marco Gorelli의 [Don’t start with good first issues](https://labs.quansight.org/blog/dont-start-with-good-first-issues)를 참고하세요.

pandas의 공식 지원 타입 스텁인 [pandas-stubs](https://github.com/pandas-dev/pandas-stubs/issues)에 대한 기여도 환영합니다. 별도의 프로젝트로 관리되므로 이 가이드에서 설명하는 이슈 할당과 풀 리퀘스트 규칙은 적용되지 않습니다. 시작하기 전에 해당 프로젝트의 기여 지침을 확인하세요.

여러 [기여자 커뮤니티](community.md#community) 소통 채널이 있으니 얼마든지 참여해서 알아 가는 동안 질문하세요. 신규 기여자를 위한 정기 회의, 개발 회의, 개발 메일링 리스트, 기여자 커뮤니티를 위한 Slack 등이 있습니다. 모든 pandas 기여자는 이 공간에서 서로 연결될 수 있습니다. 오랫동안 함께한 메인테이너도 처음에는 여러분과 똑같은 기분이었으며, 저희가 일하는 방식과 무엇이 어디에 있는지 알아 가는 여러분을 기꺼이 환영하고 지원합니다. 더 알아보려면 다음 절들을 살펴보세요.

## [이슈 할당과 풀 리퀘스트 생명 주기](#id4)

기여를 공정하게 유지하고 중복 작업을 피하기 위해 pandas는 이슈를 맡는 과정과 풀 리퀘스트가 진행되는 과정을 자동화합니다. 이 절에서는 그 규칙과 자동화가 하는 일을 설명합니다.

### [이슈 맡기](#id5)

풀 리퀘스트를 열기 전에 이슈에 `/take`라고 댓글을 달아 이슈를 맡으세요. 봇이 이슈를 자신에게 할당합니다.

다음 조건을 만족하는 이슈를 맡을 수 있습니다.

- `Needs Triage`, `Needs Discussion`, `Needs Info`, `Closing Candidate` 레이블이 **없어야** 합니다. 이런 이슈는 작업을 시작하기 전에 메인테이너나 신고자가 더 살펴야 하므로 `/take`가 거절됩니다. 그리고
- 이미 다른 사람에게 할당되어 있지 **않아야** 합니다.

모두가 이슈를 맡을 수 있도록 한 번에 가질 수 있는 열린 이슈는 최대 **2**개입니다. 현재 맡은 이슈 중 하나가 닫히거나 `/untake`로 놓을 때까지 추가 이슈에 대한 `/take`는 거절됩니다. pandas 메인테이너에게는 이 제한이 적용되지 않습니다.

마음이 바뀌면 `/untake`라고 댓글을 달아 이슈를 놓아서 다른 사람이 맡을 수 있게 하세요. 그 이슈에 대한 열린 풀 리퀘스트가 있는 동안에는 `/untake`가 거절되므로 풀 리퀘스트를 먼저 닫으세요.

### [풀 리퀘스트 열기](#id6)

설명에 닫기 키워드를 써서(예: `closes #1234`) 풀 리퀘스트를 그것이 해결하는 이슈에 연결하세요.

풀 리퀘스트는 **자신에게 할당된** 이슈에 연결되어야 합니다. 아무도 맡지 않은 이슈에 연결된 풀 리퀘스트를 열면, 봇이 `Needs Issue Assignment` 레이블을 붙이고 다음에 할 일(이슈에 `/take`라고 댓글을 달아 맡기)을 댓글로 알려 줍니다. 풀 리퀘스트는 열린 채로 유지되지만 이슈가 자신에게 할당될 때까지 리뷰를 받을 가능성은 낮습니다. 할당을 받으면 매일 실행되는 작업이 레이블을 제거합니다. 나중에 할당을 잃으면 매일 실행되는 작업이 레이블을 다시 붙이고 같은 규칙이 적용됩니다.

### [리뷰와 정체 상태](#id7)

이 과정의 목적은 방치된 풀 리퀘스트를 찾아 정리하는 것뿐이며, 기다리는 동안 압박을 주려는 것이 결코 아닙니다. 풀 리퀘스트는 오직 작성자 자신이 활동하지 않을 때만 정체(stale) 상태가 되며, 리뷰를 기다리며 보낸 시간 때문에 정체 상태가 되지는 않습니다.

풀 리퀘스트가 리뷰를 기다리는 동안에는 `Awaiting Review` 레이블이 붙으며 정체 상태로 표시되지 **않습니다**. 리뷰가 아무리 오래 걸려도 할당은 유지됩니다.

메인테이너가 변경을 요청하거나 풀 리퀘스트에 `Needs Issue Assignment` 레이블이 붙어 있는 동안에는 **14일** 타이머가 시작됩니다. *자신의* 활동만이 타이머를 초기화합니다. 커밋 푸시, 리뷰 댓글에 대한 답글, 풀 리퀘스트 **또는 연결된 이슈**에 다는 댓글이 이에 해당합니다(다른 사람의 댓글은 해당하지 않습니다). 14일 동안 자신의 활동이 없으면 풀 리퀘스트가 `Stale`로 표시되고, 다음 푸시나 댓글이 레이블을 지우고 타이머를 초기화합니다. 정체 상태가 **7일** 더 이어지면 자동으로 닫힙니다. 잃는 것은 없습니다. 브랜치는 그대로 남아 있으며, 메인테이너에게 다시 열어 달라고 요청할 수 있습니다. 정체된 풀 리퀘스트가 닫히면 연결된 이슈의 할당이 자동으로 해제되어 다시 맡을 수 있게 됩니다.

피드백을 반영했고 다시 봐 주기를 원하면 **리뷰를 다시 요청하세요**(리뷰어 옆의 ↻ 버튼). 그러면 풀 리퀘스트가 `Awaiting Review`로 돌아가고 정체 타이머가 멈춥니다. 커밋을 푸시하는 것만으로는 리뷰 대기열로 돌아가지 않습니다. 변경을 요청한 메인테이너가 풀 리퀘스트를 승인해도 타이머가 멈춥니다.

참고

레이블 변경과 할당 해제는 하루에 한 번 실행되는 작업에서 처리되므로 나타나기까지 최대 하루가 걸릴 수 있습니다. 활동은 실제로 한 시점부터 계산됩니다.

이 규칙은 외부 기여에 적용되며, pandas 메인테이너의 풀 리퀘스트에는 정체 생명 주기가 적용되지 않습니다.

### [활동이 없는 할당](#id8)

이슈를 맡고도 **7일** 동안 연결된 풀 리퀘스트를 열지 않거나 활동을 이어 가지 않으면, 이슈의 할당이 자동으로 해제되어 다시 맡을 수 있게 됩니다. 준비가 되면 언제든지 다시 `/take`하셔도 됩니다.

## [풀 리퀘스트 제출하기](#id9)

### [버전 관리, Git, GitHub](#id10)

pandas는 [GitHub](https://www.github.com/pandas-dev/pandas)에서 호스팅되며, 기여하려면 [무료 GitHub 계정](https://github.com/signup/free)에 가입해야 합니다. 많은 사람이 프로젝트에서 함께 작업할 수 있도록 버전 관리에 [Git](https://git-scm.com/)을 사용합니다.

Git이 처음이라면 다음 자료를 참고해 Git을 배울 수 있습니다. 도움이 필요하면 언제든지 [기여자 커뮤니티](community.md#community)에 문의하세요.

- [Git 문서](https://git-scm.com/doc).

또한 이 프로젝트는 이 페이지에서 더 설명하는 포크 워크플로를 따릅니다. 기여자가 저장소를 포크하고 변경한 다음 풀 리퀘스트를 만드는 방식입니다. 그러므로 이 가이드의 모든 지침을 꼭 읽고 따라 주세요.

GitHub에서 포크를 통해 프로젝트에 기여하는 것이 처음이라면 [프로젝트 기여에 관한 GitHub 문서](https://docs.github.com/en/get-started/quickstart/contributing-to-projects)를 살펴보세요. GitHub는 테스트 저장소를 사용하는 짧은 튜토리얼을 제공하며, 저장소 포크, 포크 복제, 기능 브랜치 만들기, 변경 사항 푸시, 풀 리퀘스트 만들기에 익숙해지는 데 도움이 될 수 있습니다.

다음은 GitHub의 포크와 풀 리퀘스트를 더 알아보는 데 유용한 자료입니다.

- [저장소 포크에 관한 GitHub 문서](https://docs.github.com/en/get-started/quickstart/fork-a-repo).
- [풀 리퀘스트로 협업하기에 관한 GitHub 문서](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests).
- [포크로 작업하기에 관한 GitHub 문서](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks).

### [Git 시작하기](#id11)

git 설치, SSH 키 설정, git 구성에 관해서는 [GitHub의 안내](https://docs.github.com/en/get-started/quickstart/set-up-git)가 있습니다. 로컬 저장소와 GitHub 사이에서 원활하게 작업하려면 먼저 이 단계를 모두 마쳐야 합니다.

### [pandas의 포크 만들기](#id12)

코드를 작업하려면 pandas의 자기 사본(포크)이 필요합니다. [pandas 프로젝트 페이지](https://github.com/pandas-dev/pandas)로 가서 `Fork` 버튼을 누르세요. `Create Fork`를 선택하기 전에 main 브랜치만 복사하는 체크 상자를 해제해 주세요. 그런 다음 포크를 자신의 컴퓨터에 복제합니다.

```shell
git clone https://github.com/your-user-name/pandas.git pandas-yourname
cd pandas-yourname
git remote add upstream https://github.com/pandas-dev/pandas.git
git fetch upstream --tags
```

그러면 `pandas-yourname` 디렉터리가 만들어지고 저장소가 업스트림(메인 프로젝트) *pandas* 저장소에 연결됩니다.

참고

얕은 복제(1 이상의 `N`에 대해 `--depth==N`)를 수행하면 버전 번호를 더 이상 계산할 수 없으므로 `pd.show_versions()` 같은 일부 테스트와 기능이 깨질 수 있습니다.

### [기능 브랜치 만들기](#id13)

로컬 `main` 브랜치는 항상 pandas 저장소의 현재 상태를 반영해야 합니다. 먼저 메인 pandas 저장소와 비교해 최신 상태인지 확인하세요.

```shell
git checkout main
git pull upstream main --ff-only
```

그런 다음 변경 작업을 할 기능 브랜치를 만듭니다. 예를 들면 다음과 같습니다.

```shell
git checkout -b shiny-new-feature
```

이렇게 하면 작업 브랜치가 `main`에서 `shiny-new-feature` 브랜치로 바뀝니다. 브랜치가 pandas에 무엇을 가져오는지 분명하도록 이 브랜치의 변경은 버그나 기능 하나에 한정하세요. 기능 브랜치를 여러 개 두고 `git checkout` 명령으로 오갈 수 있습니다.

브랜치를 만든 뒤 main의 변경 사항으로 기능 브랜치를 갱신하려면 [PR 갱신하기](#contributing-update-pr) 절을 확인하세요.

### [코드 변경하기](#id14)

코드를 수정하기 전에 [기여 환경](contributing_environment.md#contributing-environment) 지침에 따라 알맞은 개발 환경을 설정했는지 확인하세요.

코드를 변경한 다음에는 다음을 실행해 현재까지 변경한 내용을 모두 볼 수 있습니다.

```shell
git status
```

수정하거나 추가하려던 파일에 대해 다음을 실행합니다.

```shell
git add path/to/file-to-be-added-or-changed.py
```

`git status`를 다시 실행하면 다음과 같이 표시됩니다.

```shell
On branch shiny-new-feature

     modified:   /relative/path/to/file-to-be-added-or-changed.py
```

마지막으로 설명이 담긴 커밋 메시지와 함께 변경 사항을 로컬 저장소에 커밋합니다.

```shell
git commit -m "your commit message goes here"
```

### [변경 사항 푸시하기](#id15)

변경 사항을 자신의 GitHub 페이지에 공개하려면 포크한 기능 브랜치의 커밋을 푸시합니다.

```shell
git push origin shiny-new-feature
```

여기서 `origin`은 GitHub에 있는 원격 저장소에 주어진 기본 이름입니다. 원격 저장소는 다음과 같이 볼 수 있습니다.

```shell
git remote -v
```

위에서 설명한 대로 업스트림 저장소를 추가했다면 다음과 비슷한 내용이 보입니다.

```shell
origin  git@github.com:yourname/pandas.git (fetch)
origin  git@github.com:yourname/pandas.git (push)
upstream        git://github.com/pandas-dev/pandas.git (fetch)
upstream        git://github.com/pandas-dev/pandas.git (push)
```

이제 코드가 GitHub에 있지만 아직 pandas 프로젝트의 일부는 아닙니다. 그렇게 되려면 GitHub에서 풀 리퀘스트를 제출해야 합니다.

### [풀 리퀘스트 만들기](#id16)

코드 변경을 마친 뒤 변경이 받아들여지려면 [pandas 기여 지침](contributing_codebase.md#contributing-codebase)을 따라야 합니다.

모든 것이 괜찮아 보이면 풀 리퀘스트를 만들 준비가 된 것입니다. 풀 리퀘스트는 로컬 저장소의 코드를 GitHub 커뮤니티가 검토하고 프로젝트에 병합해 다음 릴리스에 나타날 수 있게 하는 방법입니다. 풀 리퀘스트를 제출하려면 다음과 같이 합니다.

1. GitHub에서 자신의 저장소로 이동합니다
2. `Compare & pull request` 버튼을 클릭합니다
3. 그런 다음 `Commits`와 `Files Changed`를 클릭해 모든 것이 괜찮은지 마지막으로 한 번 더 확인할 수 있습니다
4. 접두어를 포함한 설명적인 제목을 씁니다. pandas에는 제목 접두어 규칙이 있습니다. 자주 쓰는 접두어와 사용할 때의 일반적인 지침은 다음과 같습니다.

   - ENH: 개선, 새 기능
   - BUG: 버그 수정
   - DOC: 문서 추가 또는 갱신
   - TST: 테스트 추가 또는 갱신
   - BLD: 빌드 과정이나 스크립트 갱신
   - PERF: 성능 개선
   - TYP: 타입 어노테이션
   - CLN: 코드 정리
5. 풀 리퀘스트 본문의 체크리스트 템플릿을 완성하고, 필요하면 체크리스트 아래에 추가 설명을 씁니다.
6. `Send Pull Request`를 클릭합니다.

그러면 이 요청이 저장소 메인테이너에게 전달되고 메인테이너가 코드를 검토합니다.

참고

오타 수정처럼 사소한 변경이 아니라면 풀 리퀘스트는 열린 Github 이슈와 연결되어야 합니다. 해당하는 기여 지침을 모두 지키지 않은 풀 리퀘스트는 메인테이너가 닫을 수 있습니다. 품질 좋은 풀 리퀘스트를 꾸준히 보여 준 기여자는 모든 지침을 엄격히 따르지 않아도 될 수 있습니다.

경고

pandas는 프로젝트에 의미 있게 기여하지 않는 품질 낮은 풀 리퀘스트를 받아들이지 않습니다. 메인테이너는 이런 풀 리퀘스트를 닫고 품질 낮은 풀 리퀘스트를 거듭 제출하는 사용자를 차단할 권리를 가집니다.

### [풀 리퀘스트 갱신하기](#id17)

풀 리퀘스트에 대한 리뷰에 따라 아마 코드를 어느 정도 변경해야 할 것입니다. [코드 커밋 단계](#contributing-commit-code)를 다시 따라 피드백을 반영하고 풀 리퀘스트를 갱신할 수 있습니다.

pandas `main` 브랜치의 갱신 내용이 풀 리퀘스트에 반영되는 것도 중요합니다. pandas `main` 브랜치의 변경 사항으로 기능 브랜치를 갱신하려면 다음을 실행하세요.

```shell
git checkout shiny-new-feature
git fetch upstream
git merge upstream/main
```

충돌이 없으면(또는 자동으로 해결할 수 있으면) 기본 커밋 메시지가 담긴 파일이 열리며, 그냥 저장하고 파일을 닫으면 됩니다.

병합 충돌이 있으면 그 충돌을 해결해야 합니다. 방법에 관한 설명은 예를 들어 <https://help.github.com/articles/resolving-a-merge-conflict-using-the-command-line/> 을 참고하세요.

충돌을 해결한 다음에는 다음을 실행하세요.

1. `git add -u`로 갱신한 파일을 스테이징합니다.
2. `git commit`으로 병합을 마칩니다.

참고

브랜치를 `main`으로 갱신하려는 시점에 커밋하지 않은 변경 사항이 있으면 갱신하기 전에 `stash`해야 합니다([stash 문서](https://git-scm.com/book/en/v2/Git-Tools-Stashing-and-Cleaning)를 참고하세요). 그러면 변경 사항이 저장되고 갱신한 뒤에 다시 적용할 수 있습니다.

기능 브랜치를 로컬에서 갱신했으면 이제 GitHub의 브랜치에 푸시해 풀 리퀘스트를 갱신할 수 있습니다.

```shell
git push origin shiny-new-feature
```

모든 `git push`는 브랜치의 변경 사항으로 풀 리퀘스트를 자동으로 갱신하고 [지속적 통합](contributing_codebase.md#contributing-ci) 검사를 다시 시작합니다.

### [개발 환경 갱신하기](#id18)

로컬 `main` 브랜치를 pandas `main` 브랜치의 갱신 내용으로 주기적으로 갱신하고, 개발 중에 사용하는 여러 패키지의 변경 사항을 반영하도록 개발 환경을 갱신하는 것이 중요합니다.

[conda](contributing_environment.md#contributing-conda)를 사용한다면 다음을 실행하세요.

```shell
git checkout main
git fetch upstream
git merge upstream/main
conda activate pandas-dev
conda env update -f environment.yml --prune
```

[pip](contributing_environment.md#contributing-pip)를 사용한다면 다음을 실행하세요.

```shell
git checkout main
git fetch upstream
git merge upstream/main
# activate the virtual environment based on your platform
python -m pip install --upgrade -r requirements-dev.txt
```

## [성공적인 풀 리퀘스트를 위한 팁](#id19)

[풀 리퀘스트 만들기](#making-a-pull-request) 단계까지 왔다면 핵심 기여자 중 한 명이 살펴볼 수 있습니다. 다만 소수의 사람이 모든 기여를 검토하는 책임을 맡고 있어 병목이 생기는 일이 많다는 점을 알아 두세요.

풀 리퀘스트가 리뷰를 받을 가능성을 높이려면 다음과 같이 해야 합니다.

- 사소하지 않은 변경에서는 PR의 목적이 분명해지도록 **열린 이슈를 참조하세요**
- **알맞은 테스트를 갖추세요**. 모든 PR에서 테스트가 첫 부분이어야 합니다
- **풀 리퀘스트를 가능한 한 단순하게 유지하세요**. 큰 PR은 검토에 더 오래 걸립니다
- **CI가 녹색 상태인지 확인하세요**. 그렇지 않으면 리뷰어가 보지 않을 수도 있습니다
- 요청이 있을 때나 며칠마다 [풀 리퀘스트 갱신하기](#updating-your-pull-request)를 **계속하세요**
