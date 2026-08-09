import os

replacements = {
    'EventsScreen.tsx': [
        ('>\n                  {b.sport_type} · {b.title}\n                </Pressable>', '>\n                  <Text>{b.sport_type} · {b.title}</Text>\n                </Pressable>'),
        ('>\n        Create Event\n        </Pressable>', '>\n        <Text>Create Event</Text>\n        </Pressable>')
    ],
    'FinanceScreen.tsx': [
        ('>\n              Record Payment\n            </Pressable>', '>\n              <Text>Record Payment</Text>\n            </Pressable>'),
        ('>\n        Record Payment\n        </Pressable>', '>\n        <Text>Record Payment</Text>\n        </Pressable>')
    ],
    'NewStudent.tsx': [
        ('>\n        Cancel\n        </Pressable>', '>\n        <Text>Cancel</Text>\n        </Pressable>')
    ],
    'Studentprofile.tsx': [
        ('>\n                {tag}\n              </Pressable>', '>\n                <Text>{tag}</Text>\n              </Pressable>'),
        ('>\n          Save Log Entry\n          </Pressable>', '>\n          <Text>Save Log Entry</Text>\n          </Pressable>'),
        ('>\n          Continue\n          </Pressable>', '>\n          <Text>Continue</Text>\n          </Pressable>'),
        ('>\n          Confirm Batch Change\n          </Pressable>', '>\n          <Text>Confirm Batch Change</Text>\n          </Pressable>'),
        ('>\n            Cancel\n          </Pressable>', '>\n            <Text>Cancel</Text>\n          </Pressable>')
    ],
    'StudentsLedger.tsx': [
        ('>\n    {label}\n    </Pressable>', '>\n    <Text>{label}</Text>\n    </Pressable>')
    ],
    'StudentsScreen.tsx': [
        ('>\n    {label}\n    </Pressable>', '>\n    <Text>{label}</Text>\n    </Pressable>'),
        ('>\n                {t}\n              </Pressable>', '>\n                <Text>{t}</Text>\n              </Pressable>'),
        ('>\n          Save Log Entry\n          </Pressable>', '>\n          <Text>Save Log Entry</Text>\n          </Pressable>'),
        ('>\n          Transfer Student\n          </Pressable>', '>\n          <Text>Transfer Student</Text>\n          </Pressable>')
    ],
    'batchesScreen.tsx': [
        ('>\n                    {s.emoji} {s.name}\n                  </Pressable>', '>\n                    <Text>{s.emoji} {s.name}</Text>\n                  </Pressable>'),
        ('>\n              Update Attendance\n            </Pressable>', '>\n              <Text>Update Attendance</Text>\n            </Pressable>'),
        ('>\n          Cancel\n          </Pressable>', '>\n          <Text>Cancel</Text>\n          </Pressable>'),
        ('>\n          Update Attendance\n          </Pressable>', '>\n          <Text>Update Attendance</Text>\n          </Pressable>')
    ]
}

directory = 'c:/Users/abhis/Desktop/crmapp-native/src/screens'
for file, reps in replacements.items():
    path = os.path.join(directory, file)
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        for old, new in reps:
            content = content.replace(old, new)
            
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed {file}")
