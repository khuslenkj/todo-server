import { Hono } from 'hono'

const app = new Hono()

type Task = {
  id: string
  name: string
  completed: boolean
}

let tasks: Task[] = []

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.get('/tasks', async (c) => c.json({tasks}, 200))

app.post('/tasks', async (c) => {
  const {name} = await c.req.json<Pick<Task, "name">>()

  if(typeof name !== "string" || !name.trim()){
    return c.json({error: "name is required"}, 400)
  }

  const newTask: Task = {
    id: crypto.randomUUID(),
    name,
    completed: false
  }

  tasks.unshift(newTask)
  return c.json({tasks}, 201)
})

app.patch('/tasks/:id', async (c) => {
  const taskID = c.req.param("id")
  const {completed} = await c.req.json<Pick<Task, "completed">>()

  if (typeof completed !== 'boolean'){
    return c.json({error: 'typeof completed must be boolean'}, 400)
  }

  const foundTask = tasks.find((task) => task.id === taskID)

  if (!foundTask) {
    return c.json({error: 'id is wrong'}, 400)
  }

  foundTask.completed = completed
  return c.json({message: 'Successfully updated'}, 200)
})

app.delete('/tasks/:id', async (c) => {
  const taskId = c.req.param("id")

  const reamaingTasks = tasks.filter((task) => task.id !== taskId)

  if (tasks.length === reamaingTasks.length) {
    return c.json({error: "couldn't delete"}, 400)
  }

  tasks = reamaingTasks
  return c.body(null, 200)
})

export default app
