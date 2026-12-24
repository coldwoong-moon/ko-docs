<!-- 원문: https://pip.pypa.io/en/stable/development/issue-triage.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

참고

이 문서 절은 현재 작성 중입니다. pip 개발자들은 이 문서를 완성하는 데 도움을 주시는 것을 환영합니다. 돕고 싶다면 [추적 이슈](https://github.com/pypa/pip/issues/6583)에 알려 주시거나, 바로 풀 리퀘스트를 제출하고 그 추적 이슈에서 언급해 주세요.

# 이슈 분류

이 문서는 pip의 이슈 추적에 대한 소개이자, 보고된 이슈의 분류를 돕는 방법에 대한 소개입니다.

## 이슈 트래커

[pip 이슈 트래커](https://github.com/pypa/pip/issues)는 프로젝트와 함께 GitHub에서 호스팅됩니다.

현재 이슈 트래커는 버그, 기능 요청, 일반적인 사용자 지원에 사용됩니다.

pip 이슈 트래커에서는 레이블과 마일스톤을 사용해 작업을 정리하고 추적합니다.

### 레이블

이슈 레이블은 다음과 같은 용도로 사용합니다.

1. 이슈 범주화하기
2. 기여자와 보고자에게 상태 정보 제공하기
3. 기여자가 작업할 일을 찾도록 돕기

현재의 레이블 모음은 접두사로 구분되는 여러 범주로 나뉩니다.

**C - 범주(Category)**
  기능 요청이나 이슈가 `pip` 기능의 어느 영역과 관련되는지

**kind**
  크래시나 하위 호환되지 않는 변경 같은 주목할 만한 특성

**OS - 운영 체제(Operating System)**
  특정 OS에만 해당하는 이슈

**project**
  `pip` 외부의 무언가와 관련됨

**resolution**
  더 이상 논의가 필요하지 않고, 조치가 정해졌으며 이슈가 대기 중이거나 닫힘

**state**
  일부 자동 레이블과 작업이 필요함을 나타내는 그 밖의 표시

**type**
  이슈의 역할이나 종류

각 범주에 속하는 개별 레이블에는 [Labels](https://github.com/pypa/pip/labels) 페이지에서 볼 수 있는 설명이 있습니다.

또한 독립적인 레이블도 여러 개 있습니다.

**good first issue**
  이 레이블은 이슈가 초보자에게 적합함을 표시하며, GitHub이 저장소를 처음 방문한 사람에게 보여 주는 배너에 나타납니다

**S: needs triage**
  이슈가 만들어질 때 부여되는 기본 레이블

**skip news**
  [뉴스 파일 요구 사항](contributing.md#choosing-news-entry-type)을 없애는, 풀 리퀘스트용 특수 레이블

**needs rebase or merge**
  병합 충돌이 있는 PR을 표시

### 자동화

이슈와 풀 리퀘스트를 관리하는 도우미가 여러 개 있습니다.

이슈 트래커에서 만들어진 이슈에는 이슈 템플릿이 자동으로 `S: needs triage` 레이블을 부여합니다. 이슈가 범주화되면 분류 담당자가 레이블을 제거합니다.

이슈에 작성자의 피드백이 필요하면 `S: awaiting response` 레이블을 붙일 수 있습니다. 작성자가 응답하면 레이블을 수동으로 제거합니다.

이슈가 닫힌 지 30일이 지나면 [lock-threads](https://github.com/dessant/lock-threads) GitHub Action이 이슈를 잠급니다(닫힌 풀 리퀘스트는 15일 뒤에 잠깁니다). 이렇게 하면 이미 닫힌 이슈를 모니터링하지 않아도 되지만, 안타깝게도 이슈에 대한 참조가 닫힌 이슈에 링크로 나타나지 않게 됩니다.

## 이슈 분류하기

사용자는 여러 가지 이유로 이슈를 만들 수 있습니다.

1. 추가하거나 개선할 수 있는 pip 기능에 대한 제안
2. pip를 사용하면서 생긴 문제
3. pip 사용성에 대한 우려
4. pip로 해결할 일반적인 패키징 문제
5. Python 패키지를 설치하거나 사용하면서 생긴 문제
6. 가상 환경을 관리하면서 생긴 문제
7. Python 설치를 관리하면서 생긴 문제

이슈를 분류한다는 것은 어떤 종류의 이슈가 발생하고 있는지 파악하고 다음을 하는 것을 뜻합니다.

- 버그 확인하기
- 지원 제공하기
- 도구의 사용에 관해 논의하고 설계하기

구체적으로 이슈를 처리하려면 다음과 같이 합니다.

1. 이슈 제목 읽기
2. 이슈 설명 훑어보기
3. 질문하기
4. 시간이 있으면 재현해 보기
5. 관련 이슈를 검색하거나 떠올려 링크하기
6. 알맞은 관심 영역 파악하기(해당하는 경우)

모든 소통은 다른 사람과 이루어지며 [행동 강령](https://www.pypa.io/en/latest/code-of-conduct/)에 따라 존중하는 태도로 해야 한다는 점을 명심하세요.

이슈(버그 또는 지원)의 수명 주기는 일반적으로 다음과 같습니다.

1. 분류 대기(레이블 `triage`로 표시됨)
2. 이슈 확인 중 - 사용자와의 논의, 세부 정보 수집, 이슈 재현 시도(특정 범주, `S: awaiting response`, `state: needs discussion` 또는 `state: needs reproducer`로 표시될 수 있음)
3. 확인됨 - 이슈를 간단한 방법으로 꽤 일관되게 재현할 수 있거나, 이슈를 일으킬 수 있는 메커니즘이 파악됨
4. 수정 대기 - 수정 방법이 파악되었고 이슈에 대한 실질적인 논의가 필요 없으며, `state: awaiting PR`로 표시해야 함
5. 닫힘 - 여러 이유가 있을 수 있음

   - 수정됨
   - 재현할 수 없었고, 더 이상 세부 정보를 얻을 수 없으며, 진전을 이룰 수 없음
   - 실제 이슈가 다른 프로젝트에 있거나 시스템 구성과 관련된 것이었고, pip를 그에 맞게 바꿀 수 없거나 바꾸지 않을 것임

### 정보 요청하기

이슈가 발생한 맥락과 환경을 더 잘 이해하기 위해 추가 정보를 요청합니다. 상황에 따라 유용할 수 있는 구체적인 정보의 예는 다음과 같습니다.

- Pip 디버그: `pip debug`
- Pip 버전: `pip -V`
- Python 버전: `python -VV`
- Python 경로: `python -c 'import sys; print(sys.executable)'`
- `PATH`의 `python`: Unix: `which python`, Windows: `where python`
- 셸이 해석한 Python: `type python`
- pip의 출처(get-pip.py, OS 수준 패키지 관리자, ensurepip, 수동 설치)
- 가상 환경 사용 여부(`--system-site-packages`를 사용했는지?)
- conda 환경 사용 여부
- `PATH` 환경 변수
- 네트워크 상황(예: 외부와 격리된 환경, 방화벽)
- 실패하는 명령의 `--verbose` 출력
- (Unix) 실패하는 명령의 `strace` 출력(설치 중인 패키지와 같은 디렉터리에 출력하지 않도록 주의하세요. 그러지 않으면 pip가 로그 파일을 복사하느라 무한히 반복합니다…)
- (Windows) 실패하는 명령을 실행하는 동안의 [procmon](https://docs.microsoft.com/en-us/sysinternals/downloads/procmon) 출력([요청 예시](https://github.com/pypa/pip/issues/6814#issuecomment-516611389))
- 이슈와 관련된 파일의 목록(예: `ls -l venv/lib/pythonX.Y/problem-package.dist-info/`)
- 예기치 않은 동작이 예상대로 동작한 적이 있는지, 그렇다면 그때의 설정 세부 정보는 무엇이었는지(위와 같은 정보)

일반적으로 가능한 오류 원인을 확인하거나 배제하는 데 도움이 되는 정보라면 요청하는 것이 좋습니다. 상황을 이해하는 데 도움이 되지 않는 정보는 요청하지 말아야 합니다.

### 이슈 재현하기

이슈가 발생했는데 원인이 분명하지 않을 때는 독립적으로 재현할 수 있는 것이 중요합니다. 여기에는 여러 목적이 있습니다.

1. pip 버그라면 수정할 때 테스트가 필요하며, 좋은 재현 방법이 있으면 이미 거의 다 된 것입니다.
2. 제공된 안내로 재현할 수 없다면 가능한 원인을 많이 배제하는 데 도움이 됩니다.
3. 명확한 안내는 이슈를 보고하는 사람과 같은 이해를 갖는 쉬운 방법입니다.

이슈를 재현하는 가장 좋은 방법은 스크립트를 사용하는 것입니다.

스크립트는 파일로 복사해 실행할 수 있지만, 셸 출력은 한 줄씩 수동으로 복사해야 합니다.

이슈를 재현하는 스크립트는 다음과 같아야 합니다.

- 이식 가능함(해당하는 Unix 또는 Windows라는 것 외에는 시스템에 대한 가정이 적거나 없음)
- 파괴적이지 않음
- 편리함
- 실행하는 사람이 설정할 것이 거의 없거나 전혀 없음

예:

- 서로 다른 버전의 여러 wheel을 만들고 설치하기([링크](https://github.com/pypa/pip/issues/4331#issuecomment-520156471))
- 인증 오류에 작은 웹 서버 사용하기([링크](https://github.com/pypa/pip/issues/2920#issuecomment-508953118))
- docker를 사용해 시스템 또는 전역 구성 관련 이슈 테스트하기([링크](https://github.com/pypa/pip/issues/5533#issuecomment-520159896))
- docker를 사용해 특수한 파일 시스템 권한/구성 테스트하기([링크](https://github.com/pypa/pip/issues/6364#issuecomment-507074729))
- docker를 사용해 get-pip으로 전역 설치하기([링크](https://github.com/pypa/pip/issues/6498#issuecomment-513501112))
- `/usr/lib64`가 없는 시스템에서의 get-pip([링크](https://github.com/pypa/pip/issues/5379#issuecomment-515270576))
- 현재 개발 브랜치의 `pip`으로 재현하기([링크](https://github.com/pypa/pip/issues/6707#issue-467770959))

### 해결에 이르기

일부 사용자 지원 질문은 pip보다 시스템 구성과 더 관련이 있습니다. 이런 이슈도 다른 이슈와 똑같이 세심하게 주의를 기울여 다루는 것이 중요합니다. 구체적으로는 다음과 같습니다.

1. 이슈가 아주 오래되었고 사용자가 활동하지 않는 것으로 보이는 경우가 아니라면, 이슈를 닫기 전에 확인을 기다리세요
2. 사용자를 질문에 가장 알맞은 포럼으로 안내하세요.

   - Ubuntu의 경우 [askubuntu](https://askubuntu.com/)
   - 다른 linux/unix의 경우 [serverfault](https://serverfault.com/)
   - 네트워크 연결 이슈의 경우 [serverfault](https://serverfault.com/)
3. 사용자 지원 질문이 다른 포럼에서 가장 잘 해결된다고 해서 우리가 상황을 더 쉽게 만들 수 없다는 뜻은 아닙니다. 예를 들어 더 나은 경고나 오류 메시지처럼, 사용자나 여러분에게 일이 더 쉬워질 수 있었던 방법을 사용자의 질문에서 끌어내 이해하려고 노력하세요. 그 경우를 다루는 이슈가 없다면 만드세요. 이슈가 있다면 이 이슈를 닫기 전에 반드시 그 이슈를 참조하세요.
4. 사용자가 패키지 설치에 어려움을 겪고 있는데 그 패키지의 `setup.py`나 빌드 백엔드 구성이 단순하지 않을 수 있습니다. 이런 경우 문제 해결을 도울 수는 있지만, 가장 좋은 조언은 관련 프로젝트의 지원 채널로 안내하는 것입니다.
5. 원인이 이것이다 저것이다 성급하게 단정하지 마세요. 다른 사람의 문제처럼 보이는 것도 여전히 pip의 이슈이거나, 적어도 개선할 수 있는 것일 수 있습니다.
6. Python 패키징에 관한 일반적인 논의:

   - [pypa/packaging](https://github.com/pypa/packaging-problems)
   - [discuss.python.org/packaging](https://discuss.python.org/c/packaging)

### 이슈 닫기

다음과 같은 경우 이슈가 해결된 것으로 보고 닫을 수 있습니다.

- 이슈 논의에 나타난 가능한 개선점이나 문제 각각에 대해:

  - 구체적인 조치에 대한 합의가 이루어졌고, 그 조치가 프로젝트 외부의 일로 보이며 이후 프로젝트에서 후속 조치가 필요하지 않습니다.

    - PEP 갱신([python/peps](https://github.com/python/peps)에 해당 이슈가 있음)
    - 이미 다른 이슈에서 추적하고 있음
  - 프로젝트에 해당하는 이슈가 확인되었고, main 브랜치의 최신 커밋에서는 그 이슈가 더 이상 발생하지 않습니다.
- 개선 또는 기능 요청을 지지하는 사람이 더 이상 없고, 메인테이너가 열어 둘 가치가 없다고 생각합니다.
- 이슈가 중복으로 확인되었으며, 분명히 중복입니다(즉 원래 보고가 매우 훌륭하고 문제를 직접 가리킴)
- 이슈가 수정되었고, 더 이상 문제가 아님을 독립적으로 검증할 수 있습니다. 코드로 수정된 경우에는 이를 가져온 구체적인 변경/PR을 찾아 추적할 수 있도록 게시해야 합니다.

## 흔한 이슈

1. 네트워크 관련 이슈 - 재시도, 주소 조회 등이 관련된 이슈는 대개 네트워크 이슈입니다.
2. 여러 Python 버전이 있거나 OS 패키지 관리자가 관리하는 pip/python 설치(특히 Debian/Ubuntu)와 관련된 이슈. 보통 다음과 같이 나타납니다.

   1. 설치된 패키지를 찾을 수 없음
   2. 기본 라이브러리를 찾을 수 없음, 기본적인 OS 구성 요소가 없음
   3. 이런 상황에서는 사용자가 Python과 pip를 어떻게 얻었는지 확실히 알아야 합니다. 관련 패키지 관리자 명령(예: `dpkg -S`)을 알면 도움이 됩니다.

## 재배포자의 변경으로 생긴 이슈

일부 이슈는 Python/pip의 재배포자가 Python/pip에 적용한 패치 때문에 발생합니다.

일부 재배포자는 사용자를 자신의 이슈 트래커로 안내할 때 선호하는 문구를 공유했습니다.

Fedora, RHEL, CentOS(그리고 아마도 다른 파생 배포판: Rocky, Scientific, CloudLinux):

```python
This issue looks like it's caused by changes that Fedora or Red Hat
made in their pip packaging. Please file a Fedora bug at
https://bugzilla.redhat.com/enter_bug.cgi?product=Fedora&component=python-pip

cc @encukou @hroncok
```

Debian:

```python
This issue looks like it's caused by changes that Debian made in
their pip packaging. Please file a bug with Debian, with
`reportbug python3-pip` [Docs](https://www.debian.org/Bugs/Reporting).
You can link to this issue in your bug report.

In the meantime, you may be able to work-around your issue by upgrading
pip inside your virtualenv: `python -m pip install -U pip`
```

Ubuntu:

```python
This issue looks like it's caused by changes that Ubuntu made in
their pip packaging. Please file a bug with Ubuntu, with
`ubuntu-bug python3-pip` [Docs](https://help.ubuntu.com/community/ReportingBugs).
You can link to this issue in your bug report.

In the meantime, you may be able to work-around your issue by upgrading
pip inside your virtualenv: `python -m pip install -U pip`
```
