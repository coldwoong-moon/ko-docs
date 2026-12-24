<!-- 원문: https://pandas.pydata.org/docs/development/maintaining.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas 유지 관리

이 가이드는 pandas의 메인테이너를 위한 것입니다. pandas 개발 과정과 메인테이너가 되는 데 필요한 단계를 이해하려는 기여자에게도 흥미로울 수 있습니다.

주 기여 가이드는 [pandas에 기여하기](contributing.md#contributing)에서 볼 수 있습니다.

## 역할

pandas에는 **트리아지(triage)** 팀원과 **핵심(core)** 팀원이라는 두 가지 권한 수준이 있습니다.

트리아지 팀원은 이슈와 풀 리퀘스트에 레이블을 붙이고 닫을 수 있습니다.

핵심 팀원은 이슈와 풀 리퀘스트에 레이블을 붙이고 닫을 수 있으며 풀 리퀘스트를 병합할 수 있습니다.

전체 [list of permissions](https://docs.github.com/en/organizations/managing-access-to-your-organizations-repositories/repository-roles-for-an-organization)(권한 목록)는 GitHub가 공개하고 있습니다.

## 할 일

pandas는 대체로 자원봉사 프로젝트이므로 이 일들을 트리아지 팀원과 메인테이너에 대한 “기대”로 읽어서는 안 됩니다. 메인테이너가 된다는 것이 무엇을 뜻하는지에 관한 일반적인 설명입니다.

- 새로 올라온 이슈를 분류합니다([이슈 트리아지](#maintaining-triage)를 참고하세요)
- 새로 열린 풀 리퀘스트를 검토합니다
- 기존 이슈와 풀 리퀘스트의 갱신 내용에 응답합니다
- 정체된 이슈와 풀 리퀘스트의 논의와 결정을 이끕니다
- 일관성과 유지 관리성을 보장하도록 API 설계 질문에 경험과 지혜를 제공합니다
- 프로젝트를 조직합니다(개발자 회의 진행/참석, pandas 대표)

<https://matthewrocklin.com/blog/2019/05/18/maintainer> 가 흥미로운 배경 읽을거리일 수 있습니다.

## 이슈 트리아지

트리아지는 커뮤니티가 신고한 이슈를 해결하는 중요한 첫 단계이며, 일부만 기여해도 pandas 유지 관리를 돕는 훌륭한 방법입니다. 아래의 모든 단계를 마친 뒤에만 “Needs Triage” 태그를 제거하세요.

새로 열린 이슈를 분류하는 일반적인 작업 흐름은 다음과 같습니다.

1. **신고자에게 이슈를 열어 주어 고맙다고 인사하세요**

   이슈 트래커는 많은 사람이 라이브러리를 사용하는 것을 넘어 pandas 프로젝트 자체와 처음 만나는 곳입니다. 따라서 환영받는 즐거운 경험이 되기를 바랍니다.
2. **필요한 정보가 제공되었나요?**

   이상적으로는 신고자가 이슈 템플릿을 채우지만 그렇지 않은 사람이 많습니다. (사용한 pandas 버전 같은) 중요한 정보가 빠져 있으면 편하게 요청하고 이슈에 “Needs info” 레이블을 붙이세요. 신고는 [버그 신고와 개선 요청](contributing.md#contributing-bug-reports)의 지침을 따라야 합니다. 템플릿을 따르지 않았다면 그 링크를 알려 주는 것이 좋을 수 있습니다.

   제목이 이슈를 정확히 반영하는지 확인하세요. 분명하지 않으면 직접 편집하세요.
3. **중복된 이슈인가요?**

   열린 이슈가 많습니다. 새 이슈가 명백한 중복이라면 “Duplicate” 레이블을 붙이고 원래 이슈의 링크와 함께 닫으세요. 그래도 신고자에게 꼭 감사를 전하고, 원래 이슈에 의견을 보태거나 고쳐 보도록 권하세요.

   새 이슈가 더 낫거나 약간 다른 예처럼 관련 있는 정보를 제공하면, 원래 이슈에 댓글로 추가하거나 원래 글을 편집해 넣으세요.
4. **이슈가 최소한이고 재현할 수 있나요**?

   버그 신고에서는 신고자에게 재현할 수 있는 최소 예제를 요청합니다. 좋은 설명은 <https://matthewrocklin.com/blog/work/2018/02/28/minimal-bug-reports> 를 참고하세요. 예제를 재현할 수 없거나 *명백히* 최소가 아니라면, 예제를 제공하거나 제공한 예제를 단순화할 수 있는지 신고자에게 편하게 물어보세요. 재현할 수 있는 최소 예제를 작성하는 것이 어려운 일임을 인정해 주세요. 신고자가 어려움을 겪고 있으면 직접 작성해 볼 수 있으며, 그것을 포함하도록 원래 글을 편집하겠습니다.

   재현할 수 있는 예제를 제공할 수 없으면 “Needs info” 레이블을 추가하세요.

   재현할 수 있는 예제가 제공되었지만 단순화할 방법이 보이면, 더 단순한 재현 예제로 원래 글을 편집하세요.

   회귀 신고라면 `git bisect` 실행 결과를 올리세요. 자세한 정보는 [회귀 조사하기](#maintaining-regressions) 절에서 볼 수 있습니다.

   이슈가 main 브랜치에 존재하는지 확인하고, 모든 단계가 끝날 때까지 “Needs Triage” 태그가 있는지 확인하세요. main 브랜치에 존재함을 확인했으면 다른 사람이 확인되었음을 알 수 있도록 이슈에 댓글을 다세요.
5. **명확하게 정의된 기능 요청인가요?**

   일반적으로 pandas는 풀 리퀘스트를 만들기 전에 이슈에서 새 기능을 논의하고 설계하는 것을 선호합니다. 제출자가 새 기능에 대해 제안하는 API를 포함하도록 권하세요. 전체 docstring을 쓰게 하는 것이 세부를 확정하는 좋은 방법입니다.

   새 기능 요청에는 “Needs Discussion” 태그를 붙이세요. 제안이 pandas의 범위에 드는지 결정하기 전에 여러 pandas 메인테이너의 논의가 필요하기 때문입니다.
6. **사용법 질문인가요?**

   사용법 질문은 pandas 태그를 달아 StackOverflow에 올리는 것을 선호합니다. <https://stackoverflow.com/questions/tagged/pandas>

   쉽게 답할 수 있으면 관련 문서 절의 링크를 알려 주고, 앞으로 이런 질문은 StackOverflow에 올려야 한다고 알린 다음 이슈를 닫으세요.
7. **어떤 레이블과 마일스톤을 추가해야 하나요?**

   다른 사용자와 메인테이너가 이 이슈를 찾는 데 도움이 되는 관련 [레이블](https://github.com/pandas-dev/pandas/labels)을 적용하세요. 일반적으로 레이블은 다음과 같이 나뉩니다.

   - 프로젝트 주제(예: “CI”, “Web”, “Community”)
   - pandas 라이브러리의 특정 주제나 API(예: “Sorting”, “Index”)

   이슈가 회귀 신고라면 “Regression” 레이블과 다음 패치 릴리스 마일스톤을 추가하세요.

   이슈를 분류하고 검증했으면 꼭 “Needs Triage” 레이블을 제거하세요.

## 회귀 조사하기

회귀는 이전에 작동하던 코드를 의도치 않게 망가뜨리는 버그입니다. 회귀를 조사하는 일반적인 방법은 버그를 도입한 첫 커밋을 찾아 주는 [git bisect](https://git-scm.com/docs/git-bisect)를 사용하는 것입니다.

예를 들어 사용자가 pandas `1.5.0` 버전에서는 `pd.Series([1, 1]).sum()`이 `3`을 반환하지만 `1.4.0` 버전에서는 `2`를 반환했다고 신고했다고 합시다. 먼저 pandas 디렉터리에 다음 내용을 담은 `t.py` 파일을 만듭니다.

```python
import pandas as pd
assert pd.Series([1, 1]).sum() == 2
```

그런 다음 다음을 실행합니다:

```python
git bisect start
git bisect good v1.4.0
git bisect bad v1.5.0
git bisect run bash -c "python -m pip install -ve . --no-build-isolation -Ceditable-verbose=true; python t.py"
```

그러면 동작을 바꾼 첫 커밋을 찾습니다. 단계마다 C 확장을 다시 빌드해야 하므로 탐색에 시간이 걸릴 수 있습니다.

bisect를 종료하고 현재 버전을 다시 빌드합니다:

```python
git bisect reset
python -m pip install -ve . --no-build-isolation -Ceditable-verbose=true
```

찾은 내용을 해당 이슈에 보고하고 커밋 작성자를 호출해 의견을 구하세요.

참고

위의 `bisect run` 명령에서 커밋은 `t.py`가 `0`으로 종료되면 좋은 것으로, 그렇지 않으면 나쁜 것으로 봅니다. 예외 발생이 원하는 동작이라면 코드를 알맞은 `try/except` 문으로 감싸세요. 더 많은 예는 [GH 35685](https://github.com/pandas-dev/pandas/issues/35685)를 참고하세요.

## 이슈 닫기

여기서는 세심하게 다루세요. 많은 사람이 이슈를 닫는 것을 대화가 끝났다는 말로 받아들입니다. 동작이 버그가 아니거나 기능이 범위를 벗어난다고 판단되면, 대개 신고자에게 응답하거나 스스로 이슈를 닫을 시간을 주는 것이 가장 좋습니다. 하지만 신고자가 그냥 떠나는 경우도 있으며, 그럴 때는 대화가 잦아든 뒤 이슈를 닫습니다. 이슈를 닫아야 한다고 생각하지만 완전히 확신할 수 없으면 “closing candidate” 레이블을 붙이고 다른 메인테이너가 살펴보기를 기다리세요.

## 풀 리퀘스트 검토하기

정기 기여자, 트리아지 팀원, 핵심 팀원 누구나 풀 리퀘스트를 검토할 수 있습니다. 하지만 준비된 풀 리퀘스트를 병합할 수 있는 것은 핵심 팀원뿐입니다.

풀 리퀘스트를 검토할 때 확인할 사항은 다음과 같습니다.

- 테스트는 합리적인 위치, 즉 밀접하게 관련된 테스트와 같은 파일에 있어야 합니다.
- 새 공개 API는 `doc/source/reference/` 어딘가에 포함되어야 합니다.
- 새로 추가되거나 변경된 API는 docstring에서 `versionadded`나 `versionchanged` 지시문을 사용해야 합니다.
- 사용자에게 영향을 주는 변경은 알맞은 파일에 whatsnew 항목이 있어야 합니다.
- 회귀 테스트는 `# GH-1234`처럼 원래 GitHub 이슈 번호를 참조해야 합니다.
- 풀 리퀘스트에는 레이블을 붙이고 알맞은 마일스톤을 지정해야 합니다(회귀 수정과 작은 버그 수정은 다음 패치 릴리스, 그 밖에는 다음 마이너 마일스톤)
- 변경은 [버전 정책](policies.md#policies-version)을 지켜야 합니다.

## 백포트하기

pandas는 다음을 목표로 하는 포인트 릴리스(예: `1.4.3`)를 지원합니다.

1. 첫 마이너 버전 릴리스에서 도입된 새 기능의 버그를 수정합니다.

   - 예: `1.4`에 추가된 새 기능에 버그가 있으면 `1.4.3`에 수정을 적용할 수 있습니다
2. 몇 번의 마이너 릴리스 전에는 작동하던 버그를 수정합니다. 백포트가 알맞다는 핵심 팀원 사이의 합의가 있어야 합니다.

   - 예: 기능이 `1.2`에서 작동했지만 `1.3`부터 작동하지 않으면 `1.4.3`에 수정을 적용할 수 있습니다.

pandas 마이너 릴리스는 GitHub 브랜치에 기반하므로(예: `1.4`의 포인트 릴리스는 `1.4.x` 브랜치에 기반합니다), “백포트”는 풀 리퀘스트의 수정을 `main` 브랜치와 다음 포인트 릴리스에 연결된 올바른 마이너 브랜치에 병합하는 것을 뜻합니다.

기본적으로 GitHub 인터페이스에서 풀 리퀘스트가 다음 포인트 릴리스 마일스톤에 지정되어 있으면, 풀 리퀘스트가 병합된 뒤 `@meeseeksdev` 봇이 백포트 과정을 자동으로 진행합니다. 풀 리퀘스트를 올바른 버전 브랜치로 백포트하는 새 풀 리퀘스트가 만들어집니다. 때로는 병합 충돌 때문에 코드 충돌을 해결하는 풀 리퀘스트를 직접 만들어야 합니다.

봇이 백포트 과정을 자동으로 시작하지 않으면 병합된 풀 리퀘스트에 GitHub 댓글을 써서 백포트를 일으킬 수도 있습니다:

```python
@meeseeksdev backport version-branch
```

그러면 주어진 변경을 브랜치로 백포트하는 워크플로가 실행됩니다(예: @meeseeksdev backport 1.4.x)

## 오래된 이슈 정리하기

pandas의 모든 열린 이슈에는 비용이 듭니다. 열린 이슈는 중복을 찾기 어렵게 하고, pandas에서 무엇을 해야 하는지 알기 어렵게 할 수 있습니다. 그렇다고 이슈를 닫는 것 자체가 목표는 아닙니다. 저희의 목표는 pandas를 최고로 만드는 것이며, 열린 이슈의 품질을 높게 유지하는 것이 가장 좋은 방법입니다.

때때로 버그가 고쳐졌지만 이슈가 풀 리퀘스트에 연결되지 않는 경우가 있습니다. 이런 경우에는 “This has been fixed, but could use a test.”(고쳐졌지만 테스트가 있으면 좋겠습니다)라고 댓글을 달고 이슈에 “Needs Test” 레이블을 붙이세요.

오래된 이슈가 이슈 템플릿을 따르지 않으면 최소 예제, 실제 출력, 예상 출력을 포함하도록 원래 글을 편집하세요. 이슈 신고가 균일한 것은 가치 있습니다.

오래된 이슈에 재현할 수 있는 예제가 없으면 “Needs Info” 레이블을 붙이고 제공해 달라고 요청하세요(가능하면 직접 작성하세요). 적당한 기간 안에 제공되지 않으면 [이슈 닫기](#maintaining-closing)의 정책에 따라 닫으세요.

## 오래된 풀 리퀘스트 정리하기

때때로 기여자가 풀 리퀘스트를 마무리하지 못합니다. 변경을 요청한 마지막 리뷰 이후 시간이 어느 정도(이를테면 2주) 지났으면 아직 이 작업에 관심이 있는지 부드럽게 물어보세요. 응답 없이 2주 정도가 더 지나면 수고에 감사를 전한 다음, 아래 중 하나를 하세요.

- 풀 리퀘스트를 닫습니다.
- 기여자의 브랜치에 푸시해 작업을 마무리합니다(`pandas-core`에 속한 경우). 중요한 PR을 마무리하거나 작은 병합 충돌을 고치는 데 도움이 될 수 있습니다.

풀 리퀘스트를 닫는다면 원래 이슈에 “There’s a stalled PR at #1234 that may be helpful.”(도움이 될 만한 정체된 PR이 #1234에 있습니다)라고 댓글을 달아 주세요.

## pandas 메인테이너 되기

전체 과정은 [governance documents](https://github.com/pandas-dev/pandas/blob/main/web/pandas/about/governance.md)(거버넌스 문서)에 설명되어 있습니다. 요약하면, 이슈 트래커에서 도움을 주며 관심을 보이는 사람이면 누구에게나 기꺼이 트리아지 권한을 드립니다.

메인테이너를 추가하는 데 필요한 단계는 다음과 같습니다.

1. 기여자에게 연락해 합류할 의향이 있는지 묻습니다.
2. 초대를 수락하면 기여자를 알맞은 [GitHub 팀](https://github.com/orgs/pandas-dev/teams)에 추가합니다.

   - `pandas-core`는 핵심 팀원을 위한 팀입니다
   - `pandas-triage`는 pandas 트리아지 팀원을 위한 팀입니다

`pandas-core`에 추가하는 경우 두 단계가 더 있습니다.

3. 기여자를 pandas Google 그룹에 추가합니다.
4. 기여자의 GitHub 핸들을 `pandas-dev/pandas/web/pandas/config.yml`에 추가하는 풀 리퀘스트를 만듭니다.

현재 핵심 팀원 목록은 <https://github.com/pandas-dev/pandas/blob/main/web/pandas/config.yml> 에 있습니다.

## 풀 리퀘스트 병합하기

핵심 팀원만 풀 리퀘스트를 병합할 수 있습니다. 몇 가지 지침이 있습니다.

1. 대개 승인 없이 자신의 풀 리퀘스트를 직접 병합해서는 안 됩니다. CI를 고치기 위한 작은 변경(예: 패키지 버전 고정) 같은 것은 예외입니다. 매우 확신하는 변경이라면 다른 핵심 팀원의 승인을 받아 직접 병합해도 괜찮습니다.
2. 논의가 진행 중인 풀 리퀘스트나 핵심 메인테이너의 `-1` 투표가 있는 풀 리퀘스트는 병합해서는 안 됩니다. pandas는 합의로 운영됩니다.
3. 큰 변경에는 적어도 두 명의 핵심 팀원에게 +1을 받는 것이 좋습니다.

[이슈 닫기](#maintaining-closing)에 나열된 항목 외에도 풀 리퀘스트에 올바른 마일스톤이 지정되었는지 확인해야 합니다.

패치 릴리스 마일스톤으로 병합된 풀 리퀘스트는 대개 봇이 백포트합니다. 봇이 병합을 인식했는지 확인하세요(보통 1분 안에 댓글을 남깁니다). 직접 백포트해야 하면 그렇게 하고, 직접 마친 뒤 “Needs backport” 레이블을 제거하세요. 태그를 달기 전에 마일스톤 지정을 잊었다면 다음과 같이 봇에 백포트를 요청할 수 있습니다.

```console
@Meeseeksdev backport <branch>
```

## 릴리스 과정

릴리스 과정은 pandas의 스냅숏(git 커밋)을 특정 버전 번호로 사용자에게 제공합니다. 릴리스 후 새 pandas 버전은 다음 위치에서 사용할 수 있습니다.

- [새 태그](https://github.com/pandas-dev/pandas/tags)가 있는 Git 저장소
- [GitHub 릴리스](https://github.com/pandas-dev/pandas/releases)의 소스 배포판
- [PyPI](https://pypi.org/project/pandas/)의 Pip 패키지
- [conda-forge](https://anaconda.org/conda-forge/pandas)의 Conda 패키지

pandas의 새 버전을 릴리스하는 과정은 다음 절에서 자세히 설명합니다.

지침에는 릴리스할 버전(예: `1.5.2`)으로 바꿔야 하는 `<version>`이 있습니다. 릴리스할 브랜치 `<branch>`도 있으며, 이는 릴리스하는 버전이 새 버전의 릴리스 후보인지 그 밖의 버전인지에 따라 다릅니다. 릴리스 후보는 `main`에서 릴리스하고, 다른 버전은 해당 브랜치(예: `1.5.x`)에서 릴리스합니다.

### 사전 요구 사항

새 pandas 버전을 릴리스하려면 다음 권한이 필요합니다.

- [pandas](https://github.com/pandas-dev/pandas/)와 [pandas-feedstock](https://github.com/conda-forge/pandas-feedstock/) 저장소의 병합 권한. 후자의 경우 conda-forge 레시피에 자신의 GitHub 사용자 이름을 추가하는 PR을 여세요.
- pandas 저장소에 새 태그를 푸시할 권한.
- 웹사이트/문서 서버에 대한 접근 권한. 메인 서버 사용자의 `authorized_keys` 파일에 추가되도록 공개 키를 인프라 위원회에 공유하세요.
- 공지를 게시하기 위한 소셜 미디어 계정 접근 권한.

### 릴리스 전

1. 다음 주제에 관해 핵심 팀과 합의합니다.

   - 릴리스 날짜(메이저/마이너 릴리스는 보통 6개월마다, 패치 릴리스는 다음 메이저/마이너 직전의 x.x.5까지 매월 나옵니다)
   - 차단 요소(릴리스에 반드시 포함해야 하는 이슈와 PR)
   - 릴리스하는 버전의 다음 버전
2. 릴리스할 버전의 릴리스 노트를 갱신하고 정리합니다. 다음을 포함합니다.

   - 릴리스의 최종 날짜를 설정합니다
   - 사용하지 않는 글머리 항목을 제거합니다
   - 서식 문제, 오타 등이 없는지 확인합니다.
3. 릴리스하는 브랜치의 마지막 커밋에서 CI가 녹색인지 확인합니다.
4. 릴리스 후보가 아니라면 릴리스하는 브랜치로 백포트하는 풀 리퀘스트가 모두 병합되었는지, 백포트가 누락된 병합된 풀 리퀘스트가 없는지 확인합니다(이를 위해 [“Still Needs Manual Backport”](https://github.com/pandas-dev/pandas/labels/Still%20Needs%20Manual%20Backport) 레이블을 확인하세요).
5. 릴리스하는 버전 다음 버전의 새 이슈와 마일스톤을 만듭니다. 릴리스가 릴리스 후보였다면 보통 다음 메이저/마이너와 다음 패치 릴리스 모두에 대한 이슈와 마일스톤을 만들어야 합니다. 패치 릴리스의 마일스톤에는 `on-merge: backport to <branch>`라는 설명을 추가해, 태그된 PR을 봇이 자동으로 릴리스 브랜치에 백포트하게 합니다.
6. 릴리스하는 마일스톤에 있는 모든 이슈와 PR의 마일스톤을 다음 마일스톤으로 바꿉니다.

### 릴리스

pandas 복제본의 루트에서 `scripts/push_tag_for_release.sh`를 실행해 릴리스 과정을 시작합니다. 이 스크립트는 태그된 커밋을 로컬에서 만들어 푸시하고 릴리스 자동화를 일으킵니다. 릴리스할 버전과 브랜치를 인수로 지정하세요.

```bash
# e.g. A patch release
scripts/push_tag_for_release.sh 3.0.5 3.0.x
# e.g. A release candidate
scripts/push_tag_for_release.sh 3.0.0rc0 main
```

참고

새 버전의 첫 릴리스 후보를 릴리스한 뒤에는 다음을 합니다.

- 유지 관리 브랜치를 만듭니다. 예를 들면 다음과 같습니다.

```bash
git checkout main
git checkout -b 3.1.x
git push upstream 3.1.x
```

- 빈 커밋과 `dev0` 태그를 푸시해 `main`에서 다음 버전의 개발을 시작합니다. 예: 3.2.0의 경우

```bash
git checkout main
git commit --allow-empty -m "Start 3.2.0"
git tag -a v3.2.0.dev0 -m "DEV: Start 3.2.0"
git push upstream main --follow-tags
```

- RC의 최종 릴리스에 대한 GitHub 마일스톤을 유지 관리 브랜치(예: 3.1.x)로 백포트하도록 갱신합니다.

그러면 릴리스 자동화가 다음을 수행합니다.

- [“Trusted Publishing”](https://docs.pypi.org/trusted-publishers/)을 통해 소스 배포판과 휠을 [PyPI](https://pypi.org/project/pandas/#history)에 업로드합니다
- 소스 배포판과 함께 [GitHub 릴리스](https://github.com/pandas-dev/pandas/releases) 초안을 만듭니다.

  > 참고
  >
  > 기본적으로 새 Github 릴리스는 최신 릴리스로 표시됩니다. 이전 버전의 패치 릴리스라면 Github 릴리스 페이지에서 최신 릴리스 표시를 해제하세요.
- 새 Github 릴리스에서 [자동화된 conda-forge PR](https://github.com/conda-forge/pandas-feedstock/pulls)을 만듭니다. conda-forge 패키지를 생성하려면 이 PR의 CI가 녹색이 된 뒤 직접 병합해야 합니다.

  > 팁
  >
  > 자동화된 conda-forge PR이 생성되기까지는 보통 시간이 걸립니다. 제목이 `@conda-forge-admin, please update version`인 [이슈](https://github.com/conda-forge/pandas-feedstock/issues)를 직접 열어 conda-forge PR을 수동으로 일으킬 수 있습니다.

마지막으로 PyPI 업로드가 성공했는지 확인하고, GitHub 릴리스의 릴리스 노트를 검토한 다음 GitHub 릴리스를 게시합니다.

### 릴리스 후

1. 웹 서버에 로그인해 안정 버전 문서의 심볼릭 링크를 갱신합니다. 메이저와 마이너 릴리스에서는 `/var/www/html/pandas-docs/stable`이 `version/<X.Y>`를 가리키도록 편집하고, 패치 릴리스에서는 `version/<X.Y>`가 `version/<patch>`를 가리키도록 편집합니다. 정확한 지침은 다음과 같습니다(예의 버전 번호를 릴리스하는 버전에 알맞은 번호로 바꾸세요).

   - 서버에 로그인하고 올바른 사용자를 사용합니다.
   - `cd /var/www/html/pandas-docs/`
   - 메이저 또는 마이너 릴리스의 경우(`/version/2.1.0/` 문서가 서버에 업로드되었다고 가정합니다):

     - X.Y에서 X.Y.Z를 가리키는 새 심볼릭 링크를 만듭니다: `cd version; ln -sfn 2.1.0 2.1`
     - stable 심볼릭 링크가 X.Y를 가리키도록 갱신합니다: `ln -sfn version/2.1 stable`
   - 패치 릴리스의 경우(`/version/2.1.3/` 문서가 서버에 업로드되었다고 가정합니다):

     - X.Y 심볼릭 링크를 새 X.Y.Z 패치 버전으로 갱신합니다: `cd version; ln -sfn 2.1.3 2.1`
     - (stable 심볼릭 링크는 이미 올바른 X.Y 버전을 가리키고 있어야 합니다)
2. 메이저 또는 마이너 릴리스라면 문서 드롭다운 메뉴에 원하는 버전이 나오도록 소스 코드에서 `web/pandas/versions.json`을 갱신하는 PR을 엽니다.
3. 릴리스된 버전의 마일스톤과 이슈를 닫습니다.
4. 예상 릴리스 날짜와 함께 다음 릴리스를 위한 새 이슈를 만듭니다.
5. 다음 버전의 릴리스 노트 자리를 마련하는 PR을 엽니다. 예를 들어 [1.5.3의 PR](https://github.com/pandas-dev/pandas/pull/49843/files)을 참고하세요. 사용할 템플릿은 메이저, 마이너, 패치 릴리스 중 무엇인지에 따라 다르다는 점에 유의하세요.
6. 공식 채널에서 새 릴리스를 공지합니다(이전 공지를 참고하세요).

   - pandas-dev와 pydata 메일링 리스트
   - X, Mastodon, Telegram 및 LinkedIn
7. 잘못된 부분을 고치고 지난 릴리스 이후의 변경을 반영하도록 이 릴리스 지침을 갱신합니다.
