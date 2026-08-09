import os
directory = 'c:/Users/abhis/Desktop/crmapp-native/src'
for root, dirs, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                c = f.read()
            
            c = c.replace('>\n            Create Batch\n          </Pressable>', '>\n            <Text className="text-onyx font-semibold text-sm">Create Batch</Text>\n          </Pressable>')
            c = c.replace('>\n          Cancel\n          </Pressable>', '>\n          <Text className="text-white font-semibold text-sm">Cancel</Text>\n          </Pressable>')
            c = c.replace('>\n          Update Attendance\n          </Pressable>', '>\n          <Text className="text-onyx font-semibold text-sm">Update Attendance</Text>\n          </Pressable>')
            c = c.replace('>\n        Create Event\n        </Pressable>', '>\n        <Text className="text-onyx font-semibold text-sm">Create Event</Text>\n        </Pressable>')
            c = c.replace('>Receipt</Pressable>', '><Text className="text-lime text-[9px] font-semibold">Receipt</Text></Pressable>')
            c = c.replace('>\n        Record Payment\n        </Pressable>', '>\n        <Text className="text-onyx font-semibold text-sm">Record Payment</Text>\n        </Pressable>')
            c = c.replace('>\n        Add Student\n        </Pressable>', '>\n        <Text className="text-onyx font-semibold text-sm">Add Student</Text>\n        </Pressable>')
            c = c.replace('>\n        Cancel\n        </Pressable>', '>\n        <Text className="text-white font-semibold text-sm">Cancel</Text>\n        </Pressable>')
            c = c.replace('>\n          Save Log Entry\n          </Pressable>', '>\n          <Text className="text-onyx font-semibold text-sm">Save Log Entry</Text>\n          </Pressable>')
            c = c.replace('>\n          Continue\n          </Pressable>', '>\n          <Text className="text-onyx font-semibold text-sm">Continue</Text>\n          </Pressable>')
            c = c.replace('>\n          Confirm Batch Change\n          </Pressable>', '>\n          <Text className="text-onyx font-semibold text-sm">Confirm Batch Change</Text>\n          </Pressable>')
            c = c.replace('>\n          Transfer Student\n          </Pressable>', '>\n          <Text className="text-onyx font-semibold text-sm">Transfer Student</Text>\n          </Pressable>')
            c = c.replace('>\n          +\n          </Pressable>', '>\n          <Text className="text-lime font-bold">+</Text>\n          </Pressable>')
            
            with open(path, 'w', encoding='utf-8') as f:
                f.write(c)
print('Fixed raw text in Pressables!')
