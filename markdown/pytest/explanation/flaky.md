<!-- 원문: https://docs.pytest.org/en/stable/explanation/flaky.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 불안정한 테스트

“불안정한(flaky)” 테스트란 간헐적이거나 산발적으로 실패하는, 비결정적으로 동작하는 것처럼 보이는 테스트입니다. 때로는 통과하고 때로는 실패하며 그 이유가 분명하지 않습니다. 이 페이지에서는 도움이 되는 pytest 기능과, 불안정한 테스트를 식별하고 고치거나 완화하는 일반적인 전략을 설명합니다.

## 불안정한 테스트가 문제가 되는 이유

불안정한 테스트는 지속적 통합(CI) 서버를 사용해 모든 테스트가 통과해야만 새 코드 변경을 병합할 수 있는 경우 특히 골칫거리입니다. 테스트 실패가 코드 변경이 테스트를 깨뜨렸음을 뜻한다는 점에서 테스트 결과가 신뢰할 수 있는 신호가 되지 못하면, 개발자가 테스트 결과를 불신하게 되어 진짜 실패를 놓칠 수 있습니다. 또한 개발자가 테스트 스위트를 다시 실행하고 거짓 실패를 조사해야 하므로 시간 낭비의 원인이 되기도 합니다.

## 잠재적인 근본 원인

### 시스템 상태

넓게 보면, 불안정한 테스트는 테스트가 적절히 제어되지 않은 어떤 시스템 상태에 의존한다는 것, 즉 테스트 환경이 충분히 격리되지 않았다는 것을 나타냅니다. 더 높은 수준의 테스트는 더 많은 상태에 의존하므로 불안정할 가능성이 더 높습니다.

불안정한 테스트는 테스트 스위트를 병렬로 실행할 때([pytest-xdist](https://github.com/pytest-dev/pytest-xdist) 사용 등) 나타나기도 합니다. 이는 테스트가 테스트 순서에 의존한다는 것을 나타낼 수 있습니다.

- 다른 테스트가 뒷정리를 하지 않고 데이터를 남겨 두어 불안정한 테스트가 실패하는 것일 수 있습니다.
- 불안정한 테스트가 뒷정리를 하지 않는 이전 테스트의 데이터에 의존하는데, 병렬 실행에서는 그 이전 테스트가 항상 있는 것은 아닐 수 있습니다.
- 전역 상태를 수정하는 테스트는 대개 병렬로 실행할 수 없습니다.

### 지나치게 엄격한 assertion

지나치게 엄격한 assertion은 부동소수점 비교와 타이밍에서 문제를 일으킬 수 있습니다. 이때 [`pytest.approx()`](../reference/reference.md#pytest.approx "pytest.approx")가 유용합니다.

### 스레드 안전성

pytest는 단일 스레드로 동작합니다. 항상 같은 스레드에서 테스트를 순차적으로 실행하며, 스스로 스레드를 만들지 않습니다.

[pytest-xdist](https://github.com/pytest-dev/pytest-xdist)처럼 테스트를 병렬로 실행하는 플러그인의 경우에도 대개 여러 스레드를 사용하지 않고, 여러 *프로세스*를 만들어 테스트를 묶음 단위로 실행하는 방식으로 동작합니다.

물론 테스트와 픽스처가 테스트 작업 흐름의 일부로 스스로 스레드를 만드는 것은 가능하며 흔한 일입니다(예: 백그라운드에서 서버 스레드를 시작하는 픽스처나, 스레드를 만드는 프로덕션 코드를 실행하는 테스트). 하지만 몇 가지 주의해야 합니다.

- 만든 스레드는 반드시 결국 기다려야 합니다. 예를 들어 테스트가 끝날 때나 픽스처를 정리할 때 기다립니다.
- pytest가 제공하는 기본 요소([`pytest.warns()`](../reference/reference.md#pytest.warns "pytest.warns"), [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises") 등)는 스레드에 안전하지 않으므로 여러 스레드에서 사용하지 마세요.

테스트 스위트가 스레드를 사용하고 테스트 결과가 불안정하다면, 테스트가 pytest 자체의 전역 상태를 암묵적으로 사용하고 있을 가능성을 배제하지 마세요.

## 관련 기능

### xfail strict

`strict=False`를 지정한 [pytest.mark.xfail](../reference/reference.md#pytest-mark-xfail-ref)를 사용하면 테스트가 실패해도 전체 빌드가 깨지지 않도록 테스트를 마크할 수 있습니다. 이는 수동 격리와 비슷하다고 볼 수 있으며, 영구적으로 사용하기에는 다소 위험합니다.

### PYTEST_CURRENT_TEST

[`PYTEST_CURRENT_TEST`](../reference/reference.md#envvar-PYTEST_CURRENT_TEST)는 “어떤 테스트가 멈췄는지” 알아내는 데 유용할 수 있습니다. 자세한 내용은 [PYTEST_CURRENT_TEST 환경 변수](../example/simple.md#pytest-current-test-env)를 참고하세요.

### 플러그인

실패한 테스트를 다시 실행하면 통과할 기회를 추가로 주어 전체 빌드가 실패하지 않게 하므로, 불안정한 테스트의 부정적인 영향을 완화할 수 있습니다. 여러 pytest 플러그인이 이를 지원합니다.

- [pytest-rerunfailures](https://github.com/pytest-dev/pytest-rerunfailures)
- [pytest-replay](https://github.com/ESSS/pytest-replay): 이 플러그인은 CI 실행 중에 관찰된 크래시나 불안정한 테스트를 로컬에서 재현하는 데 도움이 됩니다.
- [pytest-flakefinder](https://github.com/dropbox/pytest-flakefinder) - [blog post](https://web.archive.org/web/20200313031602/https://blogs.dropbox.com/tech/2016/03/open-sourcing-pytest-tools/)

테스트를 일부러 무작위로 섞는 플러그인은 상태 문제가 있는 테스트를 드러내는 데 도움이 될 수 있습니다.

- [pytest-random-order](https://github.com/jbasko/pytest-random-order)
- [pytest-randomly](https://github.com/pytest-dev/pytest-randomly)

테스트 실패를 진짜 실패와 불안정한 실패로 분류하는 플러그인:

- [pytest-flakefighters](https://github.com/test-flare/pytest-flakefighters)

## 그 밖의 일반적인 전략

### 테스트 스위트 나누기

하나의 테스트 스위트를 단위 테스트와 통합 테스트처럼 둘로 나누고, 단위 테스트 스위트만 CI 관문으로 사용하는 경우가 흔합니다. 높은 수준의 테스트는 더 느린 경향이 있으므로 이는 빌드 시간을 관리 가능한 수준으로 유지하는 데도 도움이 됩니다. 하지만 빌드를 깨뜨리는 코드가 병합될 수 있게 되므로, 통합 테스트 결과를 더욱 주의 깊게 살펴야 합니다.

### 실패 시 비디오/스크린샷

UI 테스트에서 이는 테스트가 실패했을 때 UI의 상태가 어땠는지 이해하는 데 중요합니다. pytest-splinter는 pytest-bdd 같은 플러그인과 함께 사용할 수 있으며 [테스트 실패 시 스크린샷을 저장](https://pytest-splinter.readthedocs.io/en/latest/#automatic-screenshots-on-test-failure)할 수 있어 원인을 찾아내는 데 도움이 됩니다.

### 테스트 삭제하기 또는 다시 작성하기

다른 테스트가 그 기능을 다루고 있다면 테스트를 제거할 수도 있습니다. 그렇지 않다면 더 낮은 수준에서 다시 작성해 불안정성을 없애거나 그 원인을 더 분명하게 드러낼 수 있을 것입니다.

### 격리

Mark Lapierre는 2018년의 글에서 [격리된 테스트의 장단점](https://dev.to/mlapierre/pros-and-cons-of-quarantined-tests-2emj)을 논의합니다.

### 실패 시 다시 실행하는 CI 도구

Azure Pipelines(Azure 클라우드 CI/CD 도구, 이전 이름은 Visual Studio Team Services 또는 VSTS)에는 [불안정한 테스트를 식별](https://docs.microsoft.com/en-us/previous-versions/azure/devops/2017/dec-11-vsts?view=tfs-2017#identify-flaky-tests)하고 실패한 테스트를 다시 실행하는 기능이 있습니다.

## 연구

이 목록은 일부에 불과합니다. 이슈나 풀 리퀘스트를 제출해 목록을 늘려 주세요!

- Gao, Zebao, Yalan Liang, Myra B. Cohen, Atif M. Memon, and Zhen Wang. “Making system user interactive tests repeatable: When and what should we control?.” In *Software Engineering (ICSE), 2015 IEEE/ACM 37th IEEE International Conference on*, vol. 1, pp. 55-65. IEEE, 2015. [PDF](http://www.cs.umd.edu/~atif/pubs/gao-icse15.pdf)
- Palomba, Fabio, and Andy Zaidman. “Does refactoring of test smells induce fixing flaky tests?.” In *Software Maintenance and Evolution (ICSME), 2017 IEEE International Conference on*, pp. 1-12. IEEE, 2017. [PDF in Google Drive](https://drive.google.com/file/d/10HdcCQiuQVgW3yYUJD-TSTq1NbYEprl0/view)
- Bell, Jonathan, Owolabi Legunsen, Michael Hilton, Lamyaa Eloussi, Tifany Yung, and Darko Marinov. “DeFlaker: Automatically detecting flaky tests.” In *Proceedings of the 2018 International Conference on Software Engineering*. 2018. [PDF](https://www.jonbell.net/icse18-deflaker.pdf#section-Research)
- Dutta, Saikat and Shi, August and Choudhary, Rutvik and Zhang, Zhekun and Jain, Aryaman and Misailovic, Sasa. “Detecting flaky tests in probabilistic and machine learning applications.” In *Proceedings of the 29th ACM SIGSOFT International Symposium on Software Testing and Analysis (ISSTA)*, pp. 211-224. ACM, 2020. [PDF](https://www.cs.cornell.edu/~saikatd/papers/flash-issta20.pdf)
- Habchi, Sarra and Haben, Guillaume and Sohn, Jeongju and Franci, Adriano and Papadakis, Mike and Cordy, Maxime and Le Traon, Yves. “What Made This Test Flake? Pinpointing Classes Responsible for Test Flakiness.” In Proceedings of the 38th IEEE International Conference on Software Maintenance and Evolution (ICSME), IEEE, 2022. [PDF](https://arxiv.org/abs/2207.10143)
- Lamprou, Sokrates. “Non-deterministic tests and where to find them: Empirically investigating the relationship between flaky tests and test smells by examining test order dependency.” Bachelor thesis, Department of Computer and Information Science, Linköping University, 2022. LIU-IDA/LITH-EX-G–19/056–SE. [PDF](https://www.diva-portal.org/smash/get/diva2:1713691/FULLTEXT01.pdf)
- Leinen, Fabian and Elsner, Daniel and Pretschner, Alexander and Stahlbauer, Andreas and Sailer, Michael and Jürgens, Elmar. “Cost of Flaky Tests in Continuous Integration: An Industrial Case Study.” Technical University of Munich and CQSE GmbH, Munich, Germany, 2023. [PDF](https://mediatum.ub.tum.de/doc/1730194/1730194.pdf)
- Parry, Owain and Kapfhammer, Gregory M. and Hilton, Michael and McMinn, Phil. “A Survey of Flaky Tests.” In *Transactions on Software Engineering and Methodology (TOSEM).* vol. 31, issue 1. ACM, 2021. [PDF](https://eprints.whiterose.ac.uk/id/eprint/230095/1/parry2021.pdf)
- Parry, Owain and Kapfhammer, Gregory M. and Hilton, Michael and McMinn, Phil. “Evaluating Features for Machine Learning Detection of Order- and Non-Order-Dependent Flaky Tests.” In *2022 IEEE Conference on Software Testing, Verification and Validation (ICST)*. 2022. [PDF](https://eprints.whiterose.ac.uk/id/eprint/230092/1/parry2022b.pdf)
- Parry, Owain and Kapfhammer, Gregory M. and Hilton, Michael and McMinn, Phil. “What do developer-repaired Flaky tests tell us about the effectiveness of automated Flaky test detection?” In *Proceedings of the 3rd ACM/IEEE International Conference on Automation of Software Test (AST).* 2022. [PDF](https://philmcminn.com/publications/parry2022.pdf)
- Parry, Owain and Kapfhammer, Gregory M. and Hilton, Michael and McMinn, Phil. “Surveying the developer experience of flaky tests.” In *Proceedings of the 44th International Conference on Software Engineering (ICSE).* 2022. [PDF](https://dl.acm.org/doi/pdf/10.1145/3510457.3513037)
- Parry, Owain and Kapfhammer, Gregory M. and Hilton, Michael and McMinn, Phil. “Empirically evaluating flaky test detection techniques combining test case rerunning and machine learning models.” In *Empirical Software Engineering*. vol. 28, issue 3. Springer, 2023. [PDF](https://eprints.whiterose.ac.uk/id/eprint/198846/1/s10664-023-10307-w.pdf)
- Gruber, Martin and Roslan, Muhammad Firhard and Parry, Owain and Scharnb"{o}ck, Fabian and McMinn, Phil and Fraser, Gordon. “Do Automatic Test Generation Tools Generate Flaky Tests?” In *Proceedings of the 46th IEEE/ACM International Conference on Software Engineering (ICSE)*. 2024. [PDF](https://arxiv.org/pdf/2310.05223)
- Parry, Owain and Kapfhammer, Gregory and Hilton, Michael and McMinn, Phil. “Systemic Flakiness: An Empirical Analysis of Co-Occurring Flaky Test Failures.” In *Proceedings of the 29th International Conference on Evaluation and Assessment in Software Engineering (EASE)*. 2025. [PDF](https://arxiv.org/pdf/2504.16777)
- Parry, Owain and Kapfhammer, Gregory M. and Hilton, Michael and McMinn, Phil. “Test flimsiness: Characterizing flakiness induced by mutation to the code under test.” In *Proceedings of 2026 IEEE/ACM 48th International Conference on Software Engineering (ICSE)*. 2026. [PDF](https://eprints.whiterose.ac.uk/id/eprint/236716/)

## 자료

- [Eradicating Non-Determinism in Tests](https://martinfowler.com/articles/nonDeterminism.html), Martin Fowler, 2011년
- [No more flaky tests on the Go team](https://www.thoughtworks.com/insights/blog/no-more-flaky-tests-go-team), Pavan Sudarshan, 2012년
- [The Build That Cried Broken: Building Trust in your Continuous Integration Tests](https://www.youtube.com/embed/VotJqV4n8ig) 강연(영상), [Angie Jones](https://angiejones.tech/), SeleniumConf Austin 2017
- [Test and Code Podcast: Flaky Tests and How to Deal with Them](https://web.archive.org/web/20221201011103/https://testandcode.com/50), Brian Okken과 Anthony Shaw, 2018년
- Microsoft:

  - [How we approach testing VSTS to enable continuous delivery](https://blogs.msdn.microsoft.com/bharry/2017/06/28/testing-in-a-cloud-delivery-cadence/), Brian Harry MS, 2017년
  - [Eliminating Flaky Tests](https://docs.microsoft.com/en-us/azure/devops/learn/devops-at-microsoft/eliminating-flaky-tests) 블로그 글과 강연(영상), Munil Shah, 2017년
- Google:

  - [Flaky Tests at Google and How We Mitigate Them](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html), John Micco, 2016년
  - [Where do Google’s flaky tests come from?](https://testing.googleblog.com/2017/04/where-do-our-flaky-tests-come-from.html), Jeff Listfield, 2017년
- Dropbox: * [Athena: Our automated build health management system](https://dropbox.tech/infrastructure/athena-our-automated-build-health-management-system), Utsav Shah, 2019년 * [How To Manage Flaky Tests in your CI Workflows](https://mill-build.org/blog/4-flaky-tests.html), Li Haoyi, 2025년
- Uber: * [Handling Flaky Unit Tests in Java](https://www.uber.com/blog/handling-flaky-tests-java/), Uber Engineering, 2021년 * [Flaky Tests Overhaul at Uber](https://www.uber.com/blog/flaky-tests-overhaul/), Uber Engineering, 2024년
