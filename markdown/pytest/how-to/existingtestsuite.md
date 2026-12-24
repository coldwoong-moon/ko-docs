<!-- 원문: https://docs.pytest.org/en/stable/how-to/existingtestsuite.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 기존 테스트 스위트에서 pytest를 사용하는 방법

pytest는 대부분의 기존 테스트 스위트에서 사용할 수 있지만, Python의 기본 unittest 프레임워크 같은 다른 테스트 러너와는 동작이 다릅니다.

이 절을 활용하기 전에 [pytest를 설치](../getting-started.md#getstarted)해야 합니다.

## pytest로 기존 테스트 스위트 실행하기

어딘가에 있는 기존 저장소에 기여하고 싶다고 해 보겠습니다. 버전 관리 도구로 코드를 개발 공간에 내려받고 (선택적으로) virtualenv를 설정한 다음, 프로젝트 루트에서 다음을 실행합니다.

```bash
cd <repository>
pip install -e .  # Environment dependent alternatives include
                  # 'python setup.py develop' and 'conda develop'
```

이렇게 하면 site-packages에 코드를 가리키는 심볼릭 링크가 설정되어, 코드가 설치된 것처럼 테스트를 실행하면서 코드를 편집할 수 있습니다.

프로젝트를 개발 모드로 설정하면 테스트를 실행할 때마다 다시 설치하지 않아도 되며, 테스트가 로컬 코드를 가리키도록 sys.path를 건드리는 것보다 덜 깨지기 쉽습니다.

[tox](../explanation/goodpractices.md#use-tox) 사용도 고려해 보세요.
