import React, { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import Columns from './Columns'
import type { Column, ID, Tasks } from '../types'
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type DragStartEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext } from '@dnd-kit/sortable'
import { createPortal } from 'react-dom'
import TaskCard from './TaskCard'

const KandbanBoard = () => {
    const [columns, setColumns] = useState<Column[]>([]);
    const columnsId = useMemo(() => columns.map((col)  => col.id), [columns]);
    const [activeColumn, setActiveColumn] = useState<Column | null>(null);
    const [activeTask, setActiveTask] = useState<Tasks | null>(null);
    const [tasks, setTasks] = useState<Tasks[]>([]);

    const sensors = useSensors(
      useSensor(PointerSensor, {
        activationConstraint: {
          distance: 3
        }
      })
    );

    const createNewColumn = () => {
        
        const columnToAdd: Column = {
            id: generateId(),
            title: `Column ${columns.length + 1}`
        }

        console.log(columns);
        
        setColumns([...columns, columnToAdd])
    }

    const updateColumn = (id: ID, title: string) => {

      const newColumn = columns.map(col => {
        if(col.id !== id) return col;

        return {...col, title}
      });

      setColumns(newColumn);
    }

    const deleteColumn = (id: ID) => {

      const finalColums = columns.filter((col) => col.id !== id);

      setColumns(finalColums);

      const newTasks = tasks.filter(t => t.columnId !== id);

      setTasks(newTasks);
    }

    const generateId = () => {
        return Math.floor(Math.random() * 10001);
    }

    const onDragstart = (event: DragStartEvent) => {
     
      if(event.active.data.current?.type === "column"){
        setActiveColumn(event.active.data.current.column);
        return;
      }

      if(event.active.data.current?.type === "task"){
        setActiveTask(event.active.data.current.task);
        return;
      }
    }

    const onDragOver = (event: DragOverEvent) => {
      const { active, over } = event;

      setActiveColumn(null);

      if (!over) return;

      if (active.id === over.id) return;

      //dropping in tasks
      const isActiveATask = active.data.current?.type === "task";
      const isOverATask = over.data.current?.type === "task";

      if(isActiveATask && isOverATask){
        setTasks(tasks => {
          const activeIndex = tasks.findIndex(t => t.id === active.id);
          const overIndex = tasks.findIndex(t => t.id === over.id);

          if(!isActiveATask) return;

          tasks[activeIndex].columnId = tasks[overIndex].columnId;

          return arrayMove(tasks, activeIndex, overIndex);
        });
      }

      const isOverAColumn = over.data.current?.type === "column";

      if(isActiveATask && isOverAColumn){
        setTasks(tasks => {
          const activeIndex = tasks.findIndex(t => t.id === active.id);

          if(!isActiveATask) return;

          tasks[activeIndex].columnId = over.id;

          return arrayMove(tasks, activeIndex, activeIndex);
        });
      }
      
    }

    const onDragEnd = (event: DragEndEvent) => {

      setActiveColumn(null);
      setActiveTask(null);

      const { active, over } = event;

      setActiveColumn(null);

      if (!over) return;

      if (active.id === over.id) return;

      setColumns((columns) => {
          const activeColumnIndex = columns.findIndex(
              col => col.id === active.id
          );

          const overColumnIndex = columns.findIndex(
              col => col.id === over.id
          );

          if (activeColumnIndex === -1 || overColumnIndex === -1) {
              return columns;
          }

          return arrayMove(
              columns,
              activeColumnIndex,
              overColumnIndex
          );
      });
    };

    const createTask = (columnId: ID) => {
      const newTask: Tasks = {
        id: generateId(),
        columnId,
        content: `Tasks - ${tasks.length + 1}`
      }

      setTasks([...tasks, newTask]);
    }

    const deleteTask = (id: ID) => {
      const updatedTasks = tasks.filter(task => task.id !== id);

      setTasks(updatedTasks);
    }

    const updateTask = (id: ID, content: string) => {
      const newTasks = tasks.map(task => {
        if(task.id !== id) return task
        return {...task, content}  
      });

      setTasks(newTasks);
    }

  return (
    <>

      <div className='px-20 flex items-center justify-between mt-6'>

          <div>
              {tasks.length > 0 && (
                  <p className='text-xl font-semibold text-slate-800'>
                      All Tasks
                      <span className='ml-2 rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-600'>
                          {tasks.length}
                      </span>
                  </p>
              )}

              {tasks.length === 0 && columns.length === 0 && (
                  <p className='font-medium text-lg text-slate-500'>
                      Please add a task!
                  </p>
              )}
          </div>

          <button
              className='h-11 px-5 cursor-pointer flex items-center justify-center gap-2 rounded-lg bg-blue-950 text-white font-medium hover:bg-blue-900 transition-colors'
              onClick={createNewColumn}
          >
              <Plus size={18} />
              Add Column
          </button>

      </div>

      <div className='m-auto flex min-h-screen w-full items-center justify-center overflow-x-auto overflow-y-hidden px-40'>

        <DndContext sensors={sensors} onDragStart={onDragstart} onDragEnd={onDragEnd} onDragOver={onDragOver}>

          <div className='m-auto flex gap-4'>

            <div className='flex gap-4'>
              <SortableContext items={columnsId}>
                {
                  columns.map(column => <Columns key={column.id} column={column} updateColumn={updateColumn} deleteColumn={deleteColumn} createTask={createTask}
                    deleteTask={deleteTask}
                    updateTask={updateTask}
                    tasks={tasks.filter(col => col.columnId === column.id)} />)
                }
              </SortableContext>  
            </div>
            
            

          </div>

          {createPortal(
            <DragOverlay>
            { activeColumn && <Columns column={activeColumn} deleteColumn={deleteColumn} updateColumn={updateColumn} createTask={createTask} deleteTask={deleteTask} tasks={tasks.filter(task => task.columnId == activeColumn.id)} 
            
            /> }

            {
              activeTask && <TaskCard task={activeTask} deleteTask={deleteTask} updateTask={updateTask}  />
            }
          </DragOverlay>, document.body)}

        </DndContext>
      </div>

    </>
  )
}

export default KandbanBoard