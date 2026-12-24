<!-- 원문: https://pip.pypa.io/en/stable/ux-research-design/research-results/index.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# UX 연구 결과

2020년 한 해 동안 pip 팀은 pip의 사용자 경험을 개선하기 위해 노력하면서, 특히 pip의 새 의존성 해석기에 초점을 맞춰 pip의 UX 문제와 기회를 더 잘 이해하게 되었습니다. [Simply Secure](https://simplysecure.org/) 팀은 4가지 핵심 영역에 집중했습니다.

- [누가 pip를 사용하는지 이해하기](https://github.com/pypa/pip/issues/8518)
- [pip가 다른 패키지 관리자와 어떻게 비교되고 다른 Python 패키징 도구를 어떻게 지원하는지 이해하기](https://github.com/pypa/pip/issues/8515)
- [pip 기능이 사용되는 방식을 어떻게 개선할 수 있는지 이해하기](https://github.com/pypa/pip/issues/8516),
- [pip 문서가 어떻게 사용되고 어떻게 개선할 수 있는지 이해하기](https://github.com/pypa/pip/issues/8517)

2020년 작업의 주요 성과는 다음과 같습니다.

- 이 문서 및 자료 절!
- pip UX 연구 패널([여기에서 가입하세요!](https://mail.python.org/mailman3/lists/pip-ux-studies.python.org/))
- 새로 만들고 확장한 GitHub 이슈
- 2020년의 UX 개선 사항

  - 의존성 해석기를 지원하는 UX 작업
  - 개선된 오류 메시지
  - 지원 문서
- Pypa + pip 메인테이너를 위한 UX 교육

이 작업은 [기부자가 지원한 pip 로드맵](https://wiki.python.org/psf/Pip2020DonorFundedRoadmap)을 통해 가능했습니다.

## 홍보

pip에 관한 설문 조사와 인터뷰를 진행하고자 할 때 연락할 수 있는 사용자 연구 패널의 [참가자를 모집했습니다](https://www.ei8fdb.org/thoughts/2020/03/pip-ux-study-recruitment/). 총 472명이 패널에 가입했으며, 일부는 연구 기간 중에 탈퇴했습니다.

2020년 연구가 끝날 때, 앞으로의 UX 연구를 위해 연락받을 수 있는 [장기 패널](https://mail.python.org/mailman3/lists/pip-ux-studies.python.org/)에 참여 동의를 요청했습니다. pip 팀이 이 패널을 계속 키우고자 한다면, 참가자의 다양성을 높이기 위해 가입 양식을 여러 언어로 번역하고 지역 커뮤니티와 홍보 단체(예: PyLadies)를 더 잘 활용할 것을 권장합니다.

## 사용자 인터뷰

사용자 패널과 소셜 미디어 채널을 통해 모집한 **pip 사용자 총 48명을 인터뷰했습니다**.

인터뷰에서 사용자에게 다음을 물었습니다.

- Python을 어떻게 사용하는지
- pip를 얼마나 오래 사용했는지
- 가상 환경을 사용하는지
- pip와 관련된 보안 문제에 대처하는지, 한다면 어떻게 하는지
- 어떤 pip 명령을 자주 사용하는지
- pip로 패키지를 어떻게 설치하는지
- pip list, pip show, pip freeze를 사용한 경험
- pip wheel을 사용한 경험
- 다른 패키지 관리자를 사용하는지, 그리고 그 도구들을 사용한 경험과 비교해 pip는 어떤지
- pip를 개선하기 위해 pip 팀이 할 수 있는 일
- pip를 사용하면서 겪은 문제와 이를 해결한 방법
- pip 문서에 대한 인식과 사용
- 가치 있게 여기는 다른 기술 문서와, pip 문서가 거기에서 영감을 얻을 수 있는 방법
- pip 사용자가 문제를 해결하도록 돕기 위해 pip 팀이 제공할 수 있는 다른 자료

## 설문 조사

pip 사용자와 그들의 선호에 대한 피드백을 모으기 위해 **설문 조사 10개를 게시했습니다**.

| 제목 | 목적 | 결과 |
| --- | --- | --- |
| pip 연구 패널 설문 조사 | 사용자 연구와 사용자 테스트, 앞으로의 설문 조사에 참여할 pip 사용자를 모집합니다. 자세한 내용은 [관련 블로그 글](https://bit.ly/pip-ux-studies)을 참고하세요. | 전체 등록 472건 |
| 새 pip 해석기 테스트에 대한 피드백 | 의존성 충돌로 새 해석기가 실패하는 사용 사례를 파악합니다. 자세한 내용은 [관련 블로그 글](https://bit.ly/pip-ux-test-the-new-resolver)을 참고하세요. | 피드백 양식을 통한 응답 459건, 약 8개 이슈를 이슈 트래커로 이전 |
| 다른 패키지를 업데이트할 때 pip는 이미 설치된 패키지와의 충돌을 어떻게 처리해야 할까요? | pip가 패키지 업그레이드를 처리하는 방식이 사용자의 기대나 요구와 일치하는지 확인합니다. 자세한 내용은 [관련 블로그 글](https://www.ei8fdb.org/thoughts/2020/07/how-should-pip-handle-conflicts-when-updating-already-installed-packages/)과 [GitHub 이슈](https://github.com/pypa/pip/issues/7744)를 참고하세요. | [권장 사항을 포함한 보고서](pip-upgrade-conflict.md) 참고 |
| 사용자에 대해 알아보기 | 다음을 포함해 pip 사용자에 대해 알아봅니다.  - Python과 pip 사용 방식 - Python을 사용하기 시작한 이유와 방법 - 장애가 있는지, 있다면 Python과 pip 사용에 어떤 영향이 (있다면) 있는지 - Python과 pip를 사용할 때 보조 기술을 사용하는지, 그리고 잘 맞는지 - pip에 문제가 있을 때 어디에서 지원을 받는지 | [보고서](about-our-users.md) 참고 |
| pip 기능 구매하기 | pip 사용자에게 가장 중요한 기능이 무엇인지 파악합니다 | [보고서](prioritizing-features.md) 참고 |
| pip가 충돌하는 의존성을 설치해야 할까요? | 사용자가 충돌하는 의존성이 있는 패키지를 설치할 수 있도록 pip가 재정의 기능을 제공해야 하는지 파악합니다 | [보고서](override-conflicting-dependencies.md) 참고 |
| pip 강제 재설치는 어떻게 동작해야 할까요? | pip 강제 재설치가 지금처럼 계속 동작해야 하는지, 기능을 바꿔야 하는지, 아니면 옵션을 제거해야 하는지 파악합니다 | [보고서](pip-force-reinstall.md) 참고 |
| pip search에 대한 피드백 | pip search를 제거하거나 다시 설계할지 파악합니다. 자세한 내용은 [이 GitHub 이슈](https://github.com/pypa/pip/issues/5216)를 참고하세요. | [보고서](pip-search.md) 참고 |
| pip 문서에 대한 피드백 | 사용자 인터뷰에서 모은 피드백을 보완하기 위해 pip 문서에 대한 피드백을 수집합니다 | [보고서](improving-pips-documentation.md) 참고 |

## 전체 결과

- [pip의 사용자에 대하여](about-our-users.md)
- [사용자가 pip를 이해하는 방식](mental-models.md)
- [pip 사용자가 보안에 대해 생각하는 방식](users-and-security.md)
- [대화형 환경에서 pip가 사용되는 방식(즉 CI, CD)](ci-cd.md)
- [pip 페르소나](personas.md)
- [pip 기능의 우선순위 정하기](prioritizing-features.md)
- [충돌하는 의존성이 있는 패키지를 설치하기 위한 재정의 제공](override-conflicting-dependencies.md)
- [pip --force-reinstall](pip-force-reinstall.md)
- [pip search](pip-search.md)
- [pip 업그레이드 충돌](pip-upgrade-conflict.md)
- [pip 문서 개선](improving-pips-documentation.md)

## 더 읽을거리

- [Pip 팀 중간 보고서(블로그, 2020년 7월)](https://pyfound.blogspot.com/2020/07/pip-team-midyear-report.html)
- [cli-output으로 빠른 CLI 프로토타입 만들기(블로그, 2020년 10월)](https://www.ei8fdb.org/prototyping-command-line-interfaces-with-cli-output/)
- [pip에 변화가 옵니다(동영상)](https://www.youtube.com/watch?v=B4GQCBBsuNU)
- [이미 설치된 패키지를 업데이트할 때 pip는 의존성 충돌을 어떻게 처리해야 할까요? (블로그, 2020년 7월)](https://www.ei8fdb.org/how-should-pip-handle-conflicts-when-updating-already-installed-packages/)
- [pip의 알파 해석기를 테스트하고 의존성 충돌을 문서화하는 데 도움을 주세요(블로그, 2020년 5월)](https://www.ei8fdb.org/test-pips-alpha-resolver-and-help-us-document-dependency-conflicts/)
- [pip 설치로 생긴 의존성 충돌을 어떻게 처리하나요? (블로그, 2020년 4월)](https://www.ei8fdb.org/how-do-you-deal-with-conflicting-dependencies-caused-by-pip-installs/)
- [pip UX 연구: 응답 데이터(블로그, 2020년 3월)](https://www.ei8fdb.org/pip-ux-studies-response-data/)

기타 PyPA UX 작업:

- [PyPI 사용자 연구(블로그, 2018년 7월)](https://whoisnicoleharris.com/2018/07/22/pypi-user-research.html)
- [Warehouse - PyPI의 미래](https://whoisnicoleharris.com/warehouse/)
- [Warehouse(PyPI)의 접근성(블로그, 2018년 5월)](https://whoisnicoleharris.com/2018/05/17/warehouse-accessibility.html)
- [Warehouse 사용자 테스트(블로그, 2018년 3월)](https://whoisnicoleharris.com/2018/03/13/user-testing-warehouse.html)
- [Warehouse 설계 - 개요(블로그, 2015년 12월)](https://whoisnicoleharris.com/2015/12/31/designing-warehouse-an-overview.html)
